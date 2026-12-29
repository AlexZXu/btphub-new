import { ApiError, memberRoute } from "@/lib/api";
import { neighborhoodSchema } from "@/lib/schemas";
import { Customer, Neighborhood, Provider } from "@/models";

export const PATCH = memberRoute(["admin"], { body: neighborhoodSchema.partial() }, async ({ params, body }) => {
  const doc = await Neighborhood.findByIdAndUpdate(params.id, { $set: body });
  if (!doc) throw new ApiError(404, "Neighborhood not found.");
  return { ok: true };
});

export const DELETE = memberRoute(["admin"], {}, async ({ params }) => {
  const members = await Promise.all([
    Customer.exists({ neighborhood: params.id }),
    Provider.exists({ neighborhood: params.id }),
  ]);
  if (members.some(Boolean)) throw new ApiError(409, "Neighborhood still has members and cannot be deleted.");
  const doc = await Neighborhood.findByIdAndDelete(params.id);
  if (!doc) throw new ApiError(404, "Neighborhood not found.");
  return { ok: true };
});
