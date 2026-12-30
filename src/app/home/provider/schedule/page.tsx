import { redirect } from "next/navigation";
import CalendarMonth from "@/components/CalendarMonth";
import PortalPage from "@/components/PortalPage";
import { getCalendarEvents, getViewer } from "@/lib/data";

export default async function ProviderSchedulePage() {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  const events = await getCalendarEvents("provider", String(viewer.provider._id));
  return (
    <PortalPage title="Calendar">
      <div className="dash-card">
        <CalendarMonth events={events} size="full" mode="provider" showRecurringLink />
      </div>
    </PortalPage>
  );
}
