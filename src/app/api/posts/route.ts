import { created, memberRoute } from "@/lib/api";
import { listPosts } from "@/lib/community";
import { approvedMember } from "@/lib/members";
import { postSchema } from "@/lib/schemas";
import { Post } from "@/models";

export const GET = memberRoute(["customer", "provider"], {}, async ({ session }) => {
  const member = await approvedMember(session);
  return { posts: await listPosts(String(member.neighborhood)) };
});

export const POST = memberRoute(
  ["customer", "provider"],
  { body: postSchema, limit: { name: "post", max: 20, minutes: 60 } },
  async ({ session, body }) => {
    const member = await approvedMember(session);
    const post = await Post.create({ ...body, neighborhood: member.neighborhood, author: session.userId });
    return created(post._id);
  },
);
