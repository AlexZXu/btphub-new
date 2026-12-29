import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose/jwt/verify";
import type { Role } from "@/lib/auth";
import { canOpen, homeFor } from "@/lib/paths";
import { jwtSecret } from "@/lib/secret";

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get("btphub_access")?.value;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, jwtSecret(), { algorithms: ["HS256"] });
      if (payload.kind === "access") {
        const role = payload.role as Role;
        return canOpen(role, pathname)
          ? NextResponse.next()
          : NextResponse.redirect(new URL(homeFor(role), req.url));
      }
    } catch {
      // Expired or not ours. Try the refresh token below.
    }
  }

  // The refresh route needs the database, which middleware can't reach.
  if (req.cookies.has("btphub_refresh")) {
    const refresh = new URL("/api/auth/refresh", req.url);
    refresh.searchParams.set("next", pathname + search);
    return NextResponse.redirect(refresh);
  }
  const login = new URL("/login", req.url);
  login.searchParams.set("from", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/home/:path*", "/admin/:path*"],
};
