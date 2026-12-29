import { ApiError, memberRoute } from "@/lib/api";
import { approvedMember } from "@/lib/members";
import { notify } from "@/lib/notify";
import { messageSchema } from "@/lib/schemas";
import { Post, User } from "@/models";

export const POST = memberRoute(
  ["customer", "provider"],
  { body: messageSchema, limit: { name: "reply", max: 60, minutes: 60 } },
  async ({ session, params, body }) => {
    const member = await approvedMember(session);
    const post = await Post.findOneAndUpdate(
      { _id: params.id, neighborhood: member.neighborhood },
      { $push: { replies: { author: session.userId, text: body.text, createdAt: new Date() } } },
    );
    if (!post) throw new ApiError(404, "Post not found.");
    const author = await User.findById(post.author);
    if (author && String(author._id) !== session.userId) {
      await notify(author._id, {
        type: "reply",
        text: `${session.firstName} replied to your post.`,
        href: `/home/${author.role === "provider" ? "provider" : "customer"}`,
      });
    }
    return { ok: true };
  },
);
