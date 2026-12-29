import { redirect } from "next/navigation";
import AwaitingApproval from "@/components/AwaitingApproval";
import BookingTable from "@/components/BookingTable";
import { getBookings, getViewer } from "@/lib/data";

export default async function ProviderAwaitingPage() {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  if (viewer.provider.status !== "active") return <AwaitingApproval who="provider" status={viewer.provider.status} />;
  const rows = await getBookings("provider", String(viewer.provider._id), "pending");

  return (
    <div className="content-box">
      <div className="content-title">Requests waiting for your answer</div>
      <BookingTable rows={rows} who="provider" actions="answer" />
    </div>
  );
}
