import type { Types } from "mongoose";
import { ApiError } from "@/lib/api-error";
import { signConfirmToken, type SessionUser } from "@/lib/auth";
import { sendEmail, siteUrl } from "@/lib/email";
import { approvedCustomer } from "@/lib/members";
import { notify } from "@/lib/notify";
import { homeFor } from "@/lib/paths";
import { yearsSince } from "@/lib/time";
import { Customer, Provider, User, type ICustomer, type INeighborhood, type IProvider, type IUser } from "@/models";

export async function sendConfirmation(user: IUser) {
  const token = await signConfirmToken({ userId: String(user._id), version: user.tokenVersion ?? 0 });
  await sendEmail(user, {
    subject: "Confirm your email for BTPHub",
    text: `Please confirm your email address:\n\n${siteUrl(`/api/auth/confirm?token=${token}`)}`,
  });
}

/** Tells the people who can approve a new member that someone is waiting. */
export async function announceNewMember(user: IUser, neighborhood: INeighborhood) {
  const [families, admins] = await Promise.all([
    Customer.find({ neighborhood: neighborhood._id, status: "active" }).select("user"),
    User.find({ role: "admin" }).select("_id"),
  ]);
  const text = `${user.firstName} ${user.lastName} wants to join ${neighborhood.name} as a ${user.role === "provider" ? "sitter" : "family"}.`;
  const subject = `Someone wants to join ${neighborhood.name}`;
  await Promise.all([
    ...families.map((f) => notify(f.user, { type: "join-request", text, subject, href: "/home/customer/neighbors" })),
    ...admins.map((a) => notify(a._id, { type: "join-request", text, href: "/admin/members" })),
  ]);
}

export interface JoinRequest {
  userId: string;
  name: string;
  role: "customer" | "provider";
  age?: number;
  address: string;
  neighborhood: string;
  emailConfirmed: boolean;
  askedAt: string;
}

/** People waiting to join, everywhere or in one neighborhood, longest wait first. */
export async function listJoinRequests(neighborhoodId?: string): Promise<JoinRequest[]> {
  const filter = { status: "pending", ...(neighborhoodId ? { neighborhood: neighborhoodId } : {}) };
  type Row<T> = Omit<T, "user" | "neighborhood"> & { user: IUser | null; neighborhood: INeighborhood | null };
  const [families, sitters] = await Promise.all([
    Customer.find(filter).populate("user").populate("neighborhood").lean() as unknown as Row<ICustomer>[],
    Provider.find(filter).populate("user").populate("neighborhood").lean() as unknown as Row<IProvider>[],
  ]);
  const toRequest = (role: JoinRequest["role"], m: Row<ICustomer> | Row<IProvider>): JoinRequest[] =>
    m.user
      ? [
          {
            userId: String(m.user._id),
            name: `${m.user.firstName} ${m.user.lastName}`,
            role,
            age: "birthday" in m ? yearsSince(m.birthday) : undefined,
            address: `${m.streetAddress}, ${m.city} ${m.zip}`,
            neighborhood: m.neighborhood?.name ?? "",
            emailConfirmed: m.user.emailConfirmed,
            askedAt: m._id.getTimestamp().toISOString(),
          },
        ]
      : [];
  return [
    ...families.flatMap((f) => toRequest("customer", f)),
    ...sitters.flatMap((s) => toRequest("provider", s)),
  ].sort((a, b) => a.askedAt.localeCompare(b.askedAt));
}

/** Admins decide for any neighborhood, approved families for their own. */
export async function decideMember(session: SessionUser, userId: string, action: "approve" | "decline") {
  const filter: { user: string; status: "pending"; neighborhood?: Types.ObjectId } = { user: userId, status: "pending" };
  if (session.role !== "admin") filter.neighborhood = (await approvedCustomer(session)).neighborhood;

  const change = {
    $set: { status: action === "approve" ? ("active" as const) : ("declined" as const), decidedBy: session.userId, decidedAt: new Date() },
  };
  const member = (await Customer.findOneAndUpdate(filter, change)) ?? (await Provider.findOneAndUpdate(filter, change));
  if (!member) throw new ApiError(404, "That request was already answered, or isn't in your neighborhood.");

  const user = await User.findById(userId);
  if (!user) return;
  await notify(user._id, {
    type: "approval",
    href: homeFor(user.role),
    ...(action === "approve"
      ? { subject: "You're in", text: "Your neighborhood approved you. You can use all of BTPHub now." }
      : { subject: "About your request to join", text: "Your request to join wasn't approved. If you think that's a mistake, write to us from the contact page." }),
  });
}
