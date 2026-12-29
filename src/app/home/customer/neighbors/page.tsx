import { redirect } from "next/navigation";
import AwaitingApproval from "@/components/AwaitingApproval";
import JoinRequests from "@/components/JoinRequests";
import { listJoinRequests } from "@/lib/approvals";
import { getViewer } from "@/lib/data";
import type { INeighborhood } from "@/models";

export default async function NeighborsPage() {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  if (viewer.customer.status !== "active") return <AwaitingApproval who="customer" status={viewer.customer.status} />;
  const neighborhood = viewer.customer.neighborhood as INeighborhood;

  return (
    <div className="content-box">
      <div className="content-title">People asking to join {neighborhood.name}</div>
      <p style={{ margin: "0 0 14px" }}>Only approve people you know, or whose address you recognize.</p>
      <JoinRequests requests={await listJoinRequests(String(neighborhood._id))} />
    </div>
  );
}
