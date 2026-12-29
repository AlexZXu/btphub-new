import bcrypt from "bcryptjs";
import { ApiError, route } from "@/lib/api";
import { clearAuthCookies, readResetToken } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/schemas";
import { User } from "@/models";

export const POST = route(
  { body: resetPasswordSchema, limit: { name: "reset", max: 10, minutes: 60 } },
  async ({ body }) => {
    const token = await readResetToken(body.token);
    // Raising tokenVersion makes the link work once and logs out every other device.
    const versions = token?.version ? [token.version] : [0, null];
    const res = token
      ? await User.updateOne(
          { _id: token.userId, tokenVersion: { $in: versions } },
          { $set: { passwordHash: await bcrypt.hash(body.password, 10) }, $inc: { tokenVersion: 1 } },
        )
      : null;
    if (!res?.matchedCount) throw new ApiError(400, "This link has expired or was already used. Please ask for a new one.");
    await clearAuthCookies();
    return { ok: true };
  },
);
