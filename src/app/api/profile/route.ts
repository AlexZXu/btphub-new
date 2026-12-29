import { memberRoute } from "@/lib/api";
import { familyProfileSchema, sitterProfileSchema } from "@/lib/schemas";
import { Customer, Provider } from "@/models";

// People waiting for approval can fill in their profile too.
export const PUT = memberRoute(["customer"], { body: familyProfileSchema }, async ({ session, body }) => {
  await Customer.updateOne({ user: session.userId }, { $set: body });
  return { ok: true };
});

export const PATCH = memberRoute(["provider"], { body: sitterProfileSchema }, async ({ session, body }) => {
  await Provider.updateOne({ user: session.userId }, { $set: body });
  return { ok: true };
});
