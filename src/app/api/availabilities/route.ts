import { ApiError, created, memberRoute } from "@/lib/api";
import { availabilitySchema } from "@/lib/schemas";
import { Availability } from "@/models";

export const POST = memberRoute(["provider"], { body: availabilitySchema }, async ({ session, body }) => {
  if (!session.providerId) throw new ApiError(403, "Only sitters manage availabilities.");
  const doc = await Availability.create({ ...body, provider: session.providerId });
  return created(doc._id);
});
