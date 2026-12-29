import { redirect } from "next/navigation";
import Tabs from "@/components/Tabs";
import BookingTable from "@/components/BookingTable";
import AwaitingApproval from "@/components/AwaitingApproval";
import { type BookingScope, getBookings, getViewer } from "@/lib/data";

const TABS: { key: string; label: string; scope: BookingScope; actions?: "cancel" | "review" | "rebook" }[] = [
  { key: "upcoming", label: "Upcoming Bookings", scope: "upcoming", actions: "cancel" },
  { key: "requested", label: "Requested Bookings", scope: "pending", actions: "cancel" },
  { key: "past", label: "Past Bookings", scope: "past", actions: "review" },
  { key: "declined", label: "Declined Bookings", scope: "declined", actions: "rebook" },
  { key: "cancelled", label: "Cancelled Bookings", scope: "cancelled" },
];

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  if (viewer.customer.status !== "active") return <AwaitingApproval who="customer" status={viewer.customer.status} />;
  const { tab = "upcoming" } = await searchParams;
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = await getBookings("customer", String(viewer.customer._id), active.scope);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Tabs tabs={TABS} selected={active.key} basePath="/home/customer/bookings" />
      <div className="content-box">
        <div className="content-title">{active.label}</div>
        <BookingTable
          rows={rows}
          who="customer"
          showStatus={active.key !== "past" && active.key !== "cancelled"}
          actions={active.actions}
        />
      </div>
    </div>
  );
}
