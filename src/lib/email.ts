import { appendFile } from "node:fs/promises";
import type { IUser } from "@/models";

/** Absolute link for an email. Never built from request headers, which a caller can fake. */
export const siteUrl = (path: string) =>
  new URL(path, process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`).toString();

interface Email {
  subject: string;
  text: string;
}

/**
 * Sends through Resend when it is set up, and prints to the console otherwise.
 * A failed email is logged but never fails the request that caused it.
 */
export async function sendEmail(user: Pick<IUser, "email" | "firstName" | "demo">, { subject, text }: Email) {
  const body = `Hi ${user.firstName},\n\n${text}\n\nBTPHub`;
  const { RESEND_API_KEY, EMAIL_FROM, EMAIL_OUTBOX, NODE_ENV } = process.env;

  // Sample accounts use addresses that could belong to real people.
  if (RESEND_API_KEY && EMAIL_FROM && !user.demo) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: EMAIL_FROM, to: user.email, subject, text: body }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error(`[email] Resend answered ${res.status} for "${subject}"`);
    } catch (err) {
      console.error(`[email] could not send "${subject}"`, err);
    }
    return;
  }
  // The text holds login links, so it must stay out of production logs.
  if (NODE_ENV === "production") return;
  if (EMAIL_OUTBOX) await appendFile(EMAIL_OUTBOX, JSON.stringify({ to: user.email, subject, text: body }) + "\n");
  else console.log(`\n[email] To: ${user.email}\nSubject: ${subject}\n\n${body}\n`);
}
