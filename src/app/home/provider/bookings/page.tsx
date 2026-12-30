import { redirect } from "next/navigation";
import PortalPage from "@/components/PortalPage";
import Tabs from "@/components/Tabs";
import BookingTable from "@/components/BookingTable";
import AwaitingApproval from "@/components/AwaitingApproval";
import { type BookingScope, getBookings, getViewer } from "@/lib/data";

const TABS: { key: string; label: string; scope: BookingScope; actions?: "cancel" | "answer" }[] = [
  { key: "upcoming", label: "Upcoming", scope: "upcoming", actions: "cancel" },
  { key: "requests", label: "Requests", scope: "pending", actions: "answer" },
  { key: "past", label: "Past", scope: "past" },
  { key: "declined", label: "Declined", scope: "declined" },
  { key: "cancelled", label: "Cancelled", scope: "cancelled" },
];

export default async function ProviderBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  if (viewer.provider.status !== "active") return <AwaitingApproval who="provider" status={viewer.provider.status} />;
  const { tab = "upcoming" } = await searchParams;
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = await getBookings("provider", String(viewer.provider._id), active.scope);

  return (
    <PortalPage title="Bookings">
      <Tabs tabs={TABS} selected={active.key} basePath="/home/provider/bookings" />
      <div className="content-box">
        <BookingTable
          rows={rows}
          who="provider"
          showStatus={active.key === "upcoming" || active.key === "declined"}
          actions={active.actions}
        />
      </div>
    </PortalPage>
  );
}
