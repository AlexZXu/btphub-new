import { jwtSecret } from "@/lib/secret";

/** Runs once when the server starts, so a bad setup fails right away and not on the first login. */
export function register() {
  jwtSecret();
  if (process.env.NODE_ENV !== "production") return;
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI must be set in production.");
  if (!process.env.APP_URL) throw new Error("APP_URL must be set in production. Links in emails use it.");
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.warn("[email] RESEND_API_KEY and EMAIL_FROM are not set, so no emails will be sent.");
  }
}
