import { afterEach, describe, expect, test, vi } from "vitest";
import { register } from "@/instrumentation";
import { isBlockedDemo } from "@/lib/members";
import { canOpen, homeFor, safeNext } from "@/lib/paths";
import { jwtSecret } from "@/lib/secret";
import { localNow } from "@/lib/time";

afterEach(() => vi.unstubAllEnvs());

describe("production settings", () => {
  test.each(["", "dev-secret-change-me"])("won't sign tokens with the secret %j", (secret) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("JWT_SECRET", secret);
    expect(() => jwtSecret()).toThrow();
  });

  test("won't start without a database", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("JWT_SECRET", "x".repeat(40));
    vi.stubEnv("APP_URL", "https://example.com");
    vi.stubEnv("MONGODB_URI", "");
    await expect((async () => register())()).rejects.toThrow(/MONGODB_URI/);
  });

  test("sample accounts can't log in unless allowed", () => {
    expect(isBlockedDemo({ demo: true })).toBe(false);
    vi.stubEnv("NODE_ENV", "production");
    expect(isBlockedDemo({ demo: true })).toBe(true);
    expect(isBlockedDemo({ demo: false })).toBe(false);
    vi.stubEnv("ALLOW_DEMO_LOGINS", "true");
    expect(isBlockedDemo({ demo: true })).toBe(false);
  });
});

describe("where a role may go", () => {
  test("everyone can open their own home, so redirects can't loop", () => {
    for (const role of ["customer", "provider", "admin"] as const) expect(canOpen(role, homeFor(role))).toBe(true);
  });
  test("and nobody else's", () => {
    expect(canOpen("admin", "/home/customer")).toBe(false);
    expect(canOpen("customer", "/admin/state")).toBe(false);
    expect(canOpen("customer", "/home/provider/pending")).toBe(false);
    expect(canOpen("customer", "/home/customerx")).toBe(false);
  });
});

test.each([
  "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", "/api/auth/logout", "", null,
])("login won't follow %j", (next) => {
  expect(safeNext(next, "/home/customer")).toBe("/home/customer");
});
test("login follows a path on this site", () => {
  expect(safeNext("/home/customer/bookings?tab=past", "/")).toBe("/home/customer/bookings?tab=past");
});

test("the day turns over at midnight in Atlanta, in winter and summer", () => {
  expect(localNow(Date.parse("2027-01-06T04:59:00Z"))).toEqual({ date: "2027-01-05", time: "23:59" });
  expect(localNow(Date.parse("2027-01-06T05:00:00Z"))).toEqual({ date: "2027-01-06", time: "00:00" });
  expect(localNow(Date.parse("2027-07-06T03:59:00Z"))).toEqual({ date: "2027-07-05", time: "23:59" });
});
