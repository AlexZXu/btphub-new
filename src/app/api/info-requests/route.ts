import { created, route } from "@/lib/api";
import { infoRequestSchema } from "@/lib/schemas";
import { InfoRequest } from "@/models";

export const POST = route(
  { body: infoRequestSchema, limit: { name: "info-request", max: 5, minutes: 60 } },
  async ({ body: { state, ...rest } }) => created((await InfoRequest.create({ ...rest, stateCode: state }))._id),
);
