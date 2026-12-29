import { memberRoute } from "@/lib/api";
import { ratesSchema } from "@/lib/schemas";
import { Provider } from "@/models";

export const PUT = memberRoute(["provider"], { body: ratesSchema }, async ({ session, body }) => {
  await Provider.updateOne({ user: session.userId }, { $set: { rates: body.rates } });
  return { ok: true };
});
