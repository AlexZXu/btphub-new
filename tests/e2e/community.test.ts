import { beforeAll, describe, expect, test } from "vitest";
import { Availability, Customer, Post } from "@/models";
import { Client, connect, day, newAdmin, newBooking, newFamily, newNeighborhood, newSitter } from "./helpers";

type Family = Awaited<ReturnType<typeof newFamily>>;
type Sitter = Awaited<ReturnType<typeof newSitter>>;
let family: Family, otherFamily: Family, waitingFamily: Family, farFamily: Family;
let sitter: Sitter, farSitter: Sitter;
let admin: Awaited<ReturnType<typeof newAdmin>>;

beforeAll(async () => {
  await connect();
  const [here, there] = await Promise.all([newNeighborhood(), newNeighborhood()]);
  const at = { neighborhood: here._id };
  const away = { neighborhood: there._id };
  [family, otherFamily, waitingFamily, farFamily] = await Promise.all([
    newFamily(at), newFamily(at), newFamily({ ...at, status: "pending" }), newFamily(away),
  ]);
  [sitter, farSitter, admin] = await Promise.all([
    newSitter(at), newSitter(away), newAdmin(),
  ]);
});

describe("reviews and messages", () => {
  test("only the family, only once it's over, only once", async () => {
    const [done, ahead] = await Promise.all([
      newBooking(family, sitter, { date: day(-5), status: "accepted" }),
      newBooking(family, sitter, { date: day(15), status: "accepted" }),
    ]);
    const review = (who: { client: Client }, b: { _id: unknown }, rating = 5) =>
      who.client.request("POST", "/api/reviews", { bookingId: String(b._id), rating, text: "Lovely" });
    expect((await review(sitter, done)).status).toBe(403);
    expect((await review(otherFamily, done)).status).toBe(404);
    expect((await review(family, ahead)).status).toBe(409);
    expect((await review(family, done, 6)).status).toBe(400);
    expect((await review(family, done)).status).toBe(201);
    expect((await review(family, done)).status).toBe(409);
  });

  test("messages stay between the two sides", async () => {
    const b = await newBooking(family, sitter, { date: day(16) });
    const path = `/api/bookings/${b._id}/messages`;
    expect((await family.client.request("POST", path, { text: "Hi!" })).status).toBe(201);
    expect((await otherFamily.client.request("GET", path)).status).toBe(404);
    expect((await sitter.client.request("GET", path)).json).toMatchObject({ messages: [{ text: "Hi!", mine: false }] });
    expect((await family.client.request("GET", path)).json).toMatchObject({ messages: [{ mine: true, read: true }] });
  });
});

describe("the neighborhood feed", () => {
  test("is only for approved members of that neighborhood", async () => {
    const posted = await family.client.request("POST", "/api/posts", { type: "question", text: "Best park?" });
    expect(posted.status).toBe(201);
    const id = posted.json.id;
    expect((await waitingFamily.client.request("GET", "/api/posts")).status).toBe(403);
    expect((await waitingFamily.client.request("POST", "/api/posts", { type: "question", text: "Hi" })).status).toBe(403);
    expect((await farFamily.client.request("GET", "/api/posts")).text).not.toContain("Best park?");
    expect((await farFamily.client.request("POST", `/api/posts/${id}/replies`, { text: "Hi" })).status).toBe(404);
    expect((await sitter.client.request("POST", `/api/posts/${id}/replies`, { text: "The one on 5th" })).status).toBe(200);
    expect((await otherFamily.client.request("GET", "/api/posts")).text).toContain("The one on 5th");
    expect((await otherFamily.client.request("DELETE", `/api/posts/${id}`)).status).toBe(404);
    expect((await admin.client.request("DELETE", `/api/posts/${id}`)).status).toBe(200);
    expect(await Post.exists({ _id: id })).toBeNull();
  });
});

describe("your own records", () => {
  test("a sitter's hours belong to that sitter, and edits are checked like new ones", async () => {
    const [rule] = await Availability.find({ provider: sitter.provider._id, kind: "recurring" }).limit(1);
    const path = `/api/availabilities/${rule._id}`;
    expect((await farSitter.client.request("PUT", path, { startTime: "09:00" })).status).toBe(404);
    expect((await farSitter.client.request("DELETE", path)).status).toBe(404);
    expect((await family.client.request("DELETE", path)).status).toBe(403);
    expect((await sitter.client.request("PUT", path, { startTime: "23:00" })).status).toBe(400);
    expect((await sitter.client.request("PUT", path, { weekday: 9 })).status).toBe(400);
    expect((await sitter.client.request("PUT", path, { endTime: "21:30" })).status).toBe(200);
    expect(await Availability.findById(rule._id).lean()).toMatchObject({ startTime: "08:00", endTime: "21:30" });
  });

  test("profiles and rates can be edited, but not approval", async () => {
    const res = await waitingFamily.client.request("PUT", "/api/profile", { kidsAges: [3], pets: "", houseNotes: "", status: "active" });
    expect(res.status).toBe(200);
    expect(await Customer.findById(waitingFamily.customer._id).lean()).toMatchObject({ kidsAges: [3], status: "pending" });
    expect((await waitingFamily.client.request("PUT", "/api/profile", { kidsAges: [40] })).status).toBe(400);
    expect((await farSitter.client.request("PUT", "/api/rates", { rates: [{ serviceType: "1 Kid", rate: -4 }] })).status).toBe(400);
    expect((await farSitter.client.request("PATCH", "/api/profile", { headline: "Hello", skills: ["Reading"] })).status).toBe(200);
  });
});

describe("admin tools", () => {
  const id = "0".repeat(24);
  test.each([
    ["POST", "/api/admin/neighborhoods"],
    ["PATCH", `/api/admin/neighborhoods/${id}`],
    ["DELETE", `/api/admin/neighborhoods/${id}`],
    ["PATCH", `/api/admin/info-requests/${id}`],
    ["PATCH", "/api/admin/states/GA"],
    ["PATCH", `/api/admin/reports/${id}`],
  ])("%s %s is closed to everyone else", async (method, path) => {
    expect((await new Client().request(method, path, {})).status).toBe(401);
    expect((await family.client.request(method, path, {})).status).toBe(403);
    expect((await sitter.client.request(method, path, {})).status).toBe(403);
  });

  test("a neighborhood with members can't be deleted", async () => {
    expect((await admin.client.request("DELETE", `/api/admin/neighborhoods/${family.customer.neighborhood}`)).status).toBe(409);
  });

  test("reports reach the admin, who can close them", async () => {
    const sent = await family.client.request("POST", "/api/reports", { target: "member", targetId: String(farFamily.user._id), reason: "Test" });
    expect(sent.status).toBe(201);
    expect((await admin.client.request("PATCH", `/api/admin/reports/${sent.json.id}`, { status: "closed" })).status).toBe(200);
  });
});

test("the contact form is checked and limited", async () => {
  const c = new Client();
  const send = (over = {}) => c.request("POST", "/api/contact", { name: "A", email: "a@test.example", subject: "Hi", message: "Hello", ...over });
  expect((await send({ email: "nope" })).status).toBe(400);
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await send()).status);
  expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
});

test("a page that doesn't exist says so", async () => {
  const page = await new Client().open("/no-such-page");
  expect(page.status).toBe(404);
  expect(page.text).toContain("find that page");
});
