export const dynamic = "force-dynamic";

import JoinRequests from "@/components/JoinRequests";
import { listJoinRequests } from "@/lib/approvals";
import { requireAdmin } from "@/lib/data";

export default async function AdminMembersPage() {
  await requireAdmin();
  const requests = await listJoinRequests();
  return (
    <div style={{ padding: "0 20px 20px" }}>
      <div className="admin-heading" style={{ margin: "16px 0 12px" }}>
        Waiting to Join: <span style={{ fontWeight: 600 }}>{requests.length}</span>
      </div>
      <JoinRequests requests={requests} showNeighborhood />
    </div>
  );
}
