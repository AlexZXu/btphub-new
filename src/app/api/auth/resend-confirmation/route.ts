import { ApiError, memberRoute } from "@/lib/api";
import { sendConfirmation } from "@/lib/approvals";
import { User } from "@/models";

export const POST = memberRoute(
  ["customer", "provider"],
  { limit: { name: "resend", max: 5, minutes: 60 } },
  async ({ session }) => {
    const user = await User.findById(session.userId);
    if (!user) throw new ApiError(404, "Account not found.");
    if (!user.emailConfirmed) await sendConfirmation(user);
    return { ok: true };
  },
);
