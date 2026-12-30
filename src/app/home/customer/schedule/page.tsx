import { redirect } from "next/navigation";
import AwaitingApproval from "@/components/AwaitingApproval";
import CalendarMonth from "@/components/CalendarMonth";
import PortalPage from "@/components/PortalPage";
import { getCalendarEvents, getViewer } from "@/lib/data";

export default async function CustomerSchedulePage() {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  if (viewer.customer.status !== "active") return <AwaitingApproval who="customer" status={viewer.customer.status} />;
  const events = await getCalendarEvents("customer", String(viewer.customer._id));
  return (
    <PortalPage title="Calendar">
      <div className="dash-card">
        <CalendarMonth events={events} size="full" mode="customer" />
      </div>
    </PortalPage>
  );
}
