import type { Types } from "mongoose";
import { sendEmail, siteUrl } from "@/lib/email";
import { Notification, User } from "@/models";

interface Notice {
  type: "approval" | "join-request" | "booking" | "message" | "review" | "reply";
  text: string;
  href: string;
  /** Adds an email with this subject. */
  subject?: string;
}

export async function notify(userId: Types.ObjectId | string, { type, text, href, subject }: Notice) {
  await Notification.create({ user: userId, type, text, href });
  if (!subject) return;
  const user = await User.findById(userId);
  if (user) await sendEmail(user, { subject, text: `${text}\n\n${siteUrl(href)}` });
}
