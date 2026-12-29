import { ApiError, memberRoute } from "@/lib/api";
import { wageSchema } from "@/lib/schemas";
import { State } from "@/models";

export const PATCH = memberRoute(["admin"], { body: wageSchema }, async ({ params, body }) => {
  const doc = await State.findOneAndUpdate({ code: params.code.toUpperCase() }, { $set: body });
  if (!doc) throw new ApiError(404, "State not found.");
  return { ok: true };
});
