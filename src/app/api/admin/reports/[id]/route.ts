import { ApiError, memberRoute } from "@/lib/api";
import { reportStatusSchema } from "@/lib/schemas";
import { Report } from "@/models";

export const PATCH = memberRoute(["admin"], { body: reportStatusSchema }, async ({ params, body }) => {
  const doc = await Report.findByIdAndUpdate(params.id, { $set: { status: body.status } });
  if (!doc) throw new ApiError(404, "Report not found.");
  return { ok: true };
});
