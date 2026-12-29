import { redirect } from "next/navigation";
import Tabs from "@/components/Tabs";
import BookingTable from "@/components/BookingTable";
import AwaitingApproval from "@/components/AwaitingApproval";
import { type BookingScope, getBookings, getViewer } from "@/lib/data";

const TABS: { key: string; label: string; scope: BookingScope; actions?: "cancel" | "review" | "rebook" }[] = [
  { key: "upcoming", label: "Upcoming Bookings", scope: "upcoming", actions: "cancel" },
  { key: "past", label: "Past Bookings", scope: "past" },
  { key: "declined", label: "Declined Bookings", scope: "declined" },
  { key: "cancelled", label: "Cancelled Bookings", scope: "cancelled" },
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
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Tabs tabs={TABS} selected={active.key} basePath="/home/provider/bookings" />
      <div className="content-box">
        <div className="content-title">{active.label}</div>
        <BookingTable
          rows={rows}
          who="provider"
          showStatus={active.key !== "past" && active.key !== "cancelled"}
          actions={active.actions}
        />
      </div>
    </div>
  );
}
