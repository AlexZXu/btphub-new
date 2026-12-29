import { z } from "zod";
import { ApiError, memberRoute } from "@/lib/api";
import { availabilitySchema } from "@/lib/schemas";
import { Availability } from "@/models";

async function ownedRule(id: string, providerId: string | undefined) {
  const rule = providerId ? await Availability.findOne({ _id: id, provider: providerId }) : null;
  if (!rule) throw new ApiError(404, "Availability not found.");
  return rule;
}

export const PUT = memberRoute(
  ["provider"],
  { body: z.record(z.string(), z.unknown(), "Nothing to change.") },
  async ({ session, params, body }) => {
    const rule = await ownedRule(params.id, session.providerId);
    // Check the rule as it would look after the edit, by the same rules as a new one.
    const parsed = availabilitySchema.safeParse({ ...rule.toObject(), ...body, kind: rule.kind });
    if (!parsed.success) throw new ApiError(400, parsed.error.issues[0].message);
    rule.set(parsed.data);
    await rule.save();
    return { ok: true };
  },
);

export const DELETE = memberRoute(["provider"], {}, async ({ session, params }) => {
  await (await ownedRule(params.id, session.providerId)).deleteOne();
  return { ok: true };
});
