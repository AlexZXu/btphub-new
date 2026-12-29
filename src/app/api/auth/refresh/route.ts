import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, getRefreshToken, setAuthCookies } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { buildSession, isBlockedDemo } from "@/lib/members";
import { homeFor, safeNext } from "@/lib/paths";
import { User } from "@/models";

/** Swaps a valid refresh token for new cookies. Returns the member's role, or null. */
async function renew() {
  const token = await getRefreshToken();
  if (token) {
    await dbConnect();
    const user = await User.findById(token.userId);
    if (user && (user.tokenVersion ?? 0) === token.version && !isBlockedDemo(user)) {
      await setAuthCookies(await buildSession(user), token.version);
      return user.role;
    }
  }
  await clearAuthCookies();
  return null;
}

/** Page loads: middleware sends people here when their access token is up. */
export async function GET(req: NextRequest) {
  const role = await renew();
  const next = safeNext(req.nextUrl.searchParams.get("next"), role ? homeFor(role) : "/");
  const to = role ? next : `/login?from=${encodeURIComponent(next)}`;
  return new Response(null, { status: 307, headers: { Location: to, "Cache-Control": "no-store" } });
}

/** Requests from the page: see `lib/client-api.ts`. */
export async function POST() {
  const role = await renew();
  return role
    ? NextResponse.json({ role })
    : NextResponse.json({ error: "Please log in again." }, { status: 401 });
}
