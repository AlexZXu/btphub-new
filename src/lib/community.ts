import { shortenName } from "@/lib/format";
import { Notification, Post, type IPost, type IUser } from "@/models";

type WithAuthors = Omit<IPost, "author" | "replies"> & {
  author: IUser | null;
  replies: (Omit<IPost["replies"][number], "author"> & { author: IUser | null })[];
};

const byline = (u: IUser | null) => ({
  author: u ? shortenName(u.firstName, u.lastName) : "Former member",
  authorRole: u?.role ?? null,
});

/** A neighborhood's posts, newest first. */
export async function listPosts(neighborhoodId: string, limit = 50) {
  const posts = (await Post.find({ neighborhood: neighborhoodId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("author replies.author", "firstName lastName role")
    .lean()) as unknown as WithAuthors[];
  return posts.map((p) => ({
    id: String(p._id),
    ...byline(p.author),
    type: p.type,
    text: p.text,
    date: p.date,
    startTime: p.startTime,
    endTime: p.endTime,
    postedAt: p.createdAt.toISOString(),
    replies: p.replies.map((r) => ({
      id: String(r._id),
      ...byline(r.author),
      text: r.text,
      postedAt: r.createdAt.toISOString(),
    })),
  }));
}

export async function listNotifications(userId: string, limit = 30) {
  const rows = await Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(limit).lean();
  return rows.map((n) => ({
    id: String(n._id),
    type: n.type,
    text: n.text,
    href: n.href,
    read: Boolean(n.readAt),
    at: n.createdAt.toISOString(),
  }));
}
