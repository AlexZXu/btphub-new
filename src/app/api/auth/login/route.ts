import bcrypt from "bcryptjs";
import { ApiError, route } from "@/lib/api";
import { setAuthCookies } from "@/lib/auth";
import { buildSession, isBlockedDemo } from "@/lib/members";
import { clientIp, limitAttempts } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas";
import { User } from "@/models";

// Compared against when the email is unknown, so both cases take equally long.
const NO_USER_HASH = bcrypt.hashSync("no such user", 10);

export const POST = route(
  { body: loginSchema, limit: { name: "login", max: 50, minutes: 15 } },
  async ({ req, body: { email, password } }) => {
    await limitAttempts(`login:${clientIp(req)}:${email}`, 10, 15);

    const user = await User.findOne({ email });
    const matches = await bcrypt.compare(password, user?.passwordHash ?? NO_USER_HASH);
    if (!user || !matches) throw new ApiError(401, "Invalid email or password");
    if (isBlockedDemo(user)) throw new ApiError(403, "Sample accounts are turned off on this site.");

    await setAuthCookies(await buildSession(user), user.tokenVersion ?? 0);
    return { role: user.role };
  },
);
