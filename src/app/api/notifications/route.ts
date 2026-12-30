import { memberRoute } from "@/lib/api";
import { getPortalStatus } from "@/lib/portal";
import { Notification } from "@/models";

export const GET = memberRoute(["customer", "provider", "admin"], {}, async () => ({ ...(await getPortalStatus()) }));

/** Marks everything as read. */
export const PATCH = memberRoute(["customer", "provider", "admin"], {}, async ({ session }) => {
  await Notification.updateMany({ user: session.userId, readAt: null }, { $set: { readAt: new Date() } });
  return { ok: true };
});
