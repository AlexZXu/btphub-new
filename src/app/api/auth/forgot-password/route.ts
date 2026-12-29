import { route } from "@/lib/api";
import { signResetToken } from "@/lib/auth";
import { sendEmail, siteUrl } from "@/lib/email";
import { isBlockedDemo } from "@/lib/members";
import { limitAttempts } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/schemas";
import { User } from "@/models";

/** Answers the same way whether or not the account exists. */
export const POST = route(
  { body: forgotPasswordSchema, limit: { name: "forgot", max: 10, minutes: 60 } },
  async ({ body: { email } }) => {
    await limitAttempts(`forgot:${email}`, 5, 60);
    const user = await User.findOne({ email });
    if (user && !isBlockedDemo(user)) {
      const token = await signResetToken({ userId: String(user._id), version: user.tokenVersion ?? 0 });
      // Not awaited: waiting would show that the account exists.
      void sendEmail(user, {
        subject: "Reset your BTPHub password",
        text: `Use this link within an hour to pick a new password:\n\n${siteUrl(`/reset-password?token=${token}`)}\n\nIf you didn't ask for this, you can ignore it.`,
      });
    }
    return { ok: true };
  },
);
