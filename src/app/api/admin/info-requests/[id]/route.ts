import { ApiError, memberRoute } from "@/lib/api";
import { requestDecisionSchema } from "@/lib/schemas";
import { InfoRequest, Neighborhood } from "@/models";

/** Approve (creates the neighborhood) or deny a neighborhood request. */
export const PATCH = memberRoute(["admin"], { body: requestDecisionSchema }, async ({ params, body }) => {
  const request = await InfoRequest.findById(params.id);
  if (!request) throw new ApiError(404, "Request not found.");
  if (request.status === "processed") throw new ApiError(409, "Request already processed.");

  const { neighborhoodName: name, city, stateCode, zip } = request;
  if (body.action === "approve" && !(await Neighborhood.exists({ name, zip }))) {
    await Neighborhood.create({ name, city, stateCode, zip });
  }
  request.status = "processed";
  await request.save();
  return { ok: true };
});
