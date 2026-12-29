import { ApiError, memberRoute } from "@/lib/api";
import { Post } from "@/models";

/** Authors can take down their own post; admins can take down any. */
export const DELETE = memberRoute(["customer", "provider", "admin"], {}, async ({ session, params }) => {
  const mine = session.role === "admin" ? {} : { author: session.userId };
  const res = await Post.deleteOne({ _id: params.id, ...mine });
  if (!res.deletedCount) throw new ApiError(404, "Post not found.");
  return { ok: true };
});
