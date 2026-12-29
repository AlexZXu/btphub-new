import { redirect } from "next/navigation";
import DashboardHome from "@/components/DashboardHome";
import AwaitingApproval from "@/components/AwaitingApproval";
import { getBookings, getCalendarEvents, getViewer } from "@/lib/data";
import type { INeighborhood } from "@/models";

export default async function ProviderHomePage() {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  const providerId = String(viewer.provider._id);
  const neighborhood = viewer.provider.neighborhood as INeighborhood;
  if (viewer.provider.status !== "active") return <AwaitingApproval who="provider" status={viewer.provider.status} />;

  const [upcoming, past, pending, events] = await Promise.all([
    getBookings("provider", providerId, "upcoming"),
    getBookings("provider", providerId, "past"),
    getBookings("provider", providerId, "pending"),
    getCalendarEvents("provider", providerId),
  ]);

  return (
    <DashboardHome
      firstName={viewer.session.firstName}
      neighborhoodName={neighborhood.name}
      who="provider"
      upcoming={upcoming}
      past={past}
      pending={pending}
      events={events}
    />
  );
}
