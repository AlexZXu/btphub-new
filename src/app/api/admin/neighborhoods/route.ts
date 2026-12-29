import { ApiError, created, memberRoute } from "@/lib/api";
import { neighborhoodSchema } from "@/lib/schemas";
import { Neighborhood } from "@/models";

export const POST = memberRoute(["admin"], { body: neighborhoodSchema }, async ({ body }) => {
  if (await Neighborhood.exists({ name: body.name, zip: body.zip })) {
    throw new ApiError(409, "That neighborhood already exists.");
  }
  return created((await Neighborhood.create(body))._id);
});
