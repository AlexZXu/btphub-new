import { listNotifications } from "@/lib/community";
import { shownStatus } from "@/lib/booking-rules";
import { getViewer } from "@/lib/data";
import { localNow, today } from "@/lib/time";
import { Booking, Customer, Provider, type IBooking } from "@/models";

export interface PortalStatus {
  notifications: Awaited<ReturnType<typeof listNotifications>>;
  /** Things only this member can answer: booking requests for a sitter, people asking to join for a family. */
  waiting: number;
}

async function countWaiting({ customer, provider }: NonNullable<Awaited<ReturnType<typeof getViewer>>>) {
  if (provider?.status === "active") {
    const open = await Booking.find({ provider: provider._id, status: "pending", date: { $gte: today() } })
      .select("date startTime endTime status")
      .lean<IBooking[]>();
    return open.filter((b) => shownStatus(b, localNow()) === "pending").length;
  }
  if (customer?.status === "active") {
    const joining = { status: "pending", neighborhood: customer.neighborhood._id };
    const counts = await Promise.all([Customer.countDocuments(joining), Provider.countDocuments(joining)]);
    return counts[0] + counts[1];
  }
  return 0;
}

/** What the portal menu shows next to its links. */
export async function getPortalStatus(): Promise<PortalStatus> {
  const viewer = await getViewer();
  if (!viewer) return { notifications: [], waiting: 0 };
  const [notifications, waiting] = await Promise.all([listNotifications(viewer.session.userId), countWaiting(viewer)]);
  return { notifications, waiting };
}
