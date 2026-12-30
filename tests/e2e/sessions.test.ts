import { SignJWT, decodeJwt } from "jose";
import { beforeAll, describe, expect, inject, test } from "vitest";
import { Client, connect, linkIn, newAdmin, newFamily, newNeighborhood, newSitter, PASSWORD, waitForEmail } from "./helpers";

const secret = new TextEncoder().encode(inject("jwtSecret"));
let family: Awaited<ReturnType<typeof newFamily>>;
let sitter: Awaited<ReturnType<typeof newSitter>>;
let admin: Awaited<ReturnType<typeof newAdmin>>;

beforeAll(async () => {
  await connect();
  const { _id: neighborhood } = await newNeighborhood();
  [family, sitter, admin] = await Promise.all([newFamily({ neighborhood }), newSitter({ neighborhood }), newAdmin()]);
});

/** The same member 31 minutes later: their access token is an expired one. */
async function halfAnHourLater(client: Client) {
  const { iat: _iat, exp: _exp, ...payload } = decodeJwt(client.cookies.get("btphub_access")!);
  const expired = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 31 * 60)
    .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
    .sign(secret);
  const later = new Client();
  later.cookies = new Map(client.cookies).set("btphub_access", expired);
  return later;
}

describe("staying logged in", () => {
  test("a page still opens after 30 minutes, on the same address", async () => {
    const later = await halfAnHourLater(family.client);
    const page = await later.open("/home/customer/bookings?tab=past");
    expect(page.status).toBe(200);
    expect(page.text).toMatch(/tab--selected[^>]*>Past</);
    expect(page.trail).toHaveLength(3);
    expect(page.trail[2]).toBe("/home/customer/bookings?tab=past");
  });

  test("the page's own requests can renew the session too", async () => {
    const later = await halfAnHourLater(family.client);
    expect((await later.request("GET", "/api/notifications")).status).toBe(401);
    expect((await later.request("POST", "/api/auth/refresh")).status).toBe(200);
    expect((await later.request("GET", "/api/notifications")).status).toBe(200);
  });

  test("without a valid refresh token you land on the login page, then come back", async () => {
    const stranger = new Client();
    stranger.cookies.set("btphub_access", "junk").set("btphub_refresh", "junk");
    const page = await stranger.open("/home/customer/find");
    expect(page.trail.at(-1)).toBe("/login?from=%2Fhome%2Fcustomer%2Ffind");
    expect(stranger.cookies.size).toBe(0);
  });

  test("a refresh token doesn't work as an access token", async () => {
    const c = new Client();
    c.cookies.set("btphub_access", family.client.cookies.get("btphub_refresh")!);
    expect((await c.request("GET", "/api/notifications")).status).toBe(401);
    expect((await c.open("/home/customer")).trail.at(-1)).toMatch(/^\/login/);
  });

  test("the refresh route only sends you to this site", async () => {
    const later = await halfAnHourLater(family.client);
    const res = await later.request("GET", "/api/auth/refresh?next=//evil.example/x");
    expect(res.location?.host).toBe(new URL(inject("baseUrl")).host);
    expect(res.location?.pathname).toBe("/home/customer");
  });

  test("logging out ends it", async () => {
    const c = await new Client().login(family.user.email);
    await c.request("POST", "/api/auth/logout");
    expect((await c.open("/home/customer")).trail.at(-1)).toMatch(/^\/login/);
  });
});

describe("opening someone else's area", () => {
  test.each([
    ["admin", "/home/customer", "/admin"],
    ["admin", "/home/provider/pending", "/admin"],
    ["family", "/admin", "/home/customer"],
    ["family", "/admin/members", "/home/customer"],
    ["sitter", "/home/customer/find", "/home/provider"],
    ["sitter", "/admin/providers", "/home/provider"],
  ] as const)("%s at %s ends up at %s", async (who, path, end) => {
    const { client } = { admin, family, sitter }[who];
    const page = await client.open(path);
    expect(page.trail.at(-1)).toBe(end);
    expect(page.status).toBe(200);
  });

  test("a visitor is asked to log in", async () => {
    expect((await new Client().open("/admin/members")).trail.at(-1)).toBe("/login?from=%2Fadmin%2Fmembers");
  });
});

test("a reset link works once and logs out other devices", async () => {
  const { _id: neighborhood } = await newNeighborhood();
  const { user, client: oldDevice } = await newFamily({ neighborhood });
  const visitor = new Client();
  expect((await visitor.request("POST", "/api/auth/forgot-password", { email: user.email })).status).toBe(200);
  const link = linkIn((await waitForEmail(user.email, /Reset/)).text);
  expect((await visitor.open(link)).text).toContain("Pick a New Password");

  const token = new URL(link, "http://x").searchParams.get("token");
  const reset = () => visitor.request("POST", "/api/auth/reset-password", { token, password: "Different2!" });
  expect((await reset()).status).toBe(200);
  expect((await reset()).status).toBe(400);

  expect((await visitor.request("POST", "/api/auth/login", { email: user.email, password: PASSWORD })).status).toBe(401);
  await visitor.login(user.email, "Different2!");
  expect((await oldDevice.request("POST", "/api/auth/refresh")).status).toBe(401);
});

test("forgot password doesn't say whether an account exists", async () => {
  const [known, unknown] = await Promise.all(
    [family.user.email, "nobody@test.example"].map((email) => new Client().request("POST", "/api/auth/forgot-password", { email })),
  );
  expect(known.status).toBe(unknown.status);
  expect(known.text).toBe(unknown.text);
});

test("a confirmation token can't reset a password", async () => {
  const token = await new SignJWT({ userId: String(family.user._id), version: 0, kind: "confirm-email" })
    .setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(secret);
  expect((await new Client().request("POST", "/api/auth/reset-password", { token, password: "Different2!" })).status).toBe(400);
});

test("guessing passwords gets slowed down", async () => {
  const c = new Client();
  const statuses: number[] = [];
  for (let i = 0; i < 12; i++) {
    statuses.push((await c.request("POST", "/api/auth/login", { email: sitter.user.email, password: `wrong${i}` })).status);
  }
  expect(statuses.slice(0, 10)).toEqual(Array(10).fill(401));
  expect(statuses.slice(10)).toEqual([429, 429]);
});
