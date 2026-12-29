import type { HydratedDocument } from "mongoose";
import { ApiError } from "@/lib/api-error";
import type { SessionUser } from "@/lib/auth";
import { Customer, Provider, type ICustomer, type IProvider, type IUser } from "@/models";

/** Sample accounts share a password that is printed in the README. */
export const isBlockedDemo = (user: Pick<IUser, "demo">) =>
  user.demo && process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_LOGINS !== "true";

export async function buildSession(user: IUser): Promise<SessionUser> {
  const session: SessionUser = {
    userId: String(user._id),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
  };
  if (user.role === "customer") {
    const customer = await Customer.findOne({ user: user._id });
    if (customer) {
      session.customerId = String(customer._id);
      session.neighborhoodId = String(customer.neighborhood);
    }
  } else if (user.role === "provider") {
    const provider = await Provider.findOne({ user: user._id });
    if (provider) {
      session.providerId = String(provider._id);
      session.neighborhoodId = String(provider.neighborhood);
    }
  }
  return session;
}

type Member<T> = HydratedDocument<T>;

/**
 * The caller's family or sitter record, only if they've been approved. Always
 * read from the database: a token can be up to 30 minutes behind.
 */
export async function approvedCustomer(session: SessionUser): Promise<Member<ICustomer>> {
  const customer = await Customer.findOne({ user: session.userId });
  if (!customer || customer.status !== "active") throw new ApiError(403, NOT_APPROVED);
  return customer;
}

export async function approvedProvider(session: SessionUser): Promise<Member<IProvider>> {
  const provider = await Provider.findOne({ user: session.userId });
  if (!provider || provider.status !== "active") throw new ApiError(403, NOT_APPROVED);
  return provider;
}

export async function approvedMember(session: SessionUser): Promise<Member<ICustomer> | Member<IProvider>> {
  return session.role === "provider" ? approvedProvider(session) : approvedCustomer(session);
}

const NOT_APPROVED = "You can do this once your neighborhood approves you.";
