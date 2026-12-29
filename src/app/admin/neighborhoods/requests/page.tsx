export const dynamic = "force-dynamic";

import { listInfoRequests, requireAdmin } from "@/lib/data";
import RequestList from "./RequestList";

export default async function AdminRequestsPage() {
  await requireAdmin();
  const requests = await listInfoRequests("pending");
  return (
    <RequestList
      requests={requests.map((r) => ({
        id: r.id,
        email: r.email,
        neighborhoodName: r.neighborhoodName,
        city: r.city,
        stateCode: r.stateCode,
        zip: r.zip,
        comments: r.comments,
      }))}
    />
  );
}
