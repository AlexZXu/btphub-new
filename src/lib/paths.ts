import type { Role } from "@/lib/auth";

const HOME: Record<Role, string> = {
  customer: "/home/customer",
  provider: "/home/provider",
  admin: "/admin",
};

export const homeFor = (role: Role): string => HOME[role] ?? "/";

/** True when `role` may open `pathname`. Anything outside the members' area is open to all. */
export function canOpen(role: Role, pathname: string): boolean {
  const under = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
  if (under("/admin")) return role === "admin";
  if (under("/home")) return under(homeFor(role));
  return true;
}

/** `next` if it is a path on this site, otherwise the fallback. Stops links that log you in and send you elsewhere. */
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "http://site.invalid");
    if (url.origin !== "http://site.invalid" || url.pathname.startsWith("/api/")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
