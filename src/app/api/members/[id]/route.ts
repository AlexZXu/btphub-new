import { memberRoute } from "@/lib/api";
import { decideMember } from "@/lib/approvals";
import { memberDecisionSchema } from "@/lib/schemas";

/** Approve or decline someone who asked to join. `id` is their user id. */
export const PATCH = memberRoute(
  ["admin", "customer"],
  { body: memberDecisionSchema },
  async ({ session, params, body }) => {
    await decideMember(session, params.id, body.action);
    return { ok: true };
  },
);
