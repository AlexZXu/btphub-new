import { redirect } from "next/navigation";
import DashboardHome from "@/components/DashboardHome";
import AwaitingApproval from "@/components/AwaitingApproval";
import { listJoinRequests } from "@/lib/approvals";
import { getBookings, getCalendarEvents, getViewer } from "@/lib/data";
import type { INeighborhood } from "@/models";

export default async function CustomerHomePage() {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  const customerId = String(viewer.customer._id);
  const neighborhood = viewer.customer.neighborhood as INeighborhood;
  if (viewer.customer.status !== "active") return <AwaitingApproval who="customer" status={viewer.customer.status} />;

  const [upcoming, past, pending, events, joinRequests] = await Promise.all([
    getBookings("customer", customerId, "upcoming"),
    getBookings("customer", customerId, "past"),
    getBookings("customer", customerId, "pending"),
    getCalendarEvents("customer", customerId),
    listJoinRequests(String(neighborhood._id)),
  ]);

  return (
    <DashboardHome
      firstName={viewer.session.firstName}
      neighborhoodName={neighborhood.name}
      who="customer"
      upcoming={upcoming}
      past={past}
      pending={pending}
      events={events}
      joinRequests={joinRequests}
    />
  );
}
