import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { jwtSecret } from "@/lib/secret";

const ACCESS_COOKIE = "btphub_access";
const REFRESH_COOKIE = "btphub_refresh";
const ACCESS_TTL = "30m";
const REFRESH_TTL = "14d";
const REFRESH_MAX_AGE = 14 * 24 * 60 * 60;

export type Role = "customer" | "provider" | "admin";

export interface SessionUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  customerId?: string;
  providerId?: string;
  neighborhoodId?: string;
}

/** What a token is for. Each kind is only accepted where it belongs. */
type TokenKind = "access" | "refresh" | "confirm-email" | "reset-password";

export interface UserToken {
  userId: string;
  version: number; // the user's tokenVersion when it was signed
}

async function sign(kind: TokenKind, payload: object, ttl: string): Promise<string> {
  return new SignJWT({ ...payload, kind })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ttl)
    .sign(jwtSecret());
}

async function verify<T>(kind: TokenKind, token: string | undefined): Promise<T | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret(), { algorithms: ["HS256"] });
    return payload.kind === kind ? (payload as T) : null;
  } catch {
    return null;
  }
}

export const signConfirmToken = (t: UserToken) => sign("confirm-email", t, "7d");
export const signResetToken = (t: UserToken) => sign("reset-password", t, "1h");
export const readConfirmToken = (token: string) => verify<UserToken>("confirm-email", token);
export const readResetToken = (token: string) => verify<UserToken>("reset-password", token);

export async function setAuthCookies(user: SessionUser, version: number): Promise<void> {
  const store = await cookies();
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
  store.set(ACCESS_COOKIE, await sign("access", user, ACCESS_TTL), opts);
  store.set(REFRESH_COOKIE, await sign("refresh", { userId: user.userId, version }, REFRESH_TTL), {
    ...opts,
    maxAge: REFRESH_MAX_AGE,
  });
}

export async function clearAuthCookies(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/** The logged-in member, or null once the 30-minute access token is up. `/api/auth/refresh` renews it. */
export async function getSession(): Promise<SessionUser | null> {
  return verify<SessionUser>("access", (await cookies()).get(ACCESS_COOKIE)?.value);
}

export async function getRefreshToken(): Promise<UserToken | null> {
  return verify<UserToken>("refresh", (await cookies()).get(REFRESH_COOKIE)?.value);
}
