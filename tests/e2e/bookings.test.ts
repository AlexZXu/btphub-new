import { Types } from "mongoose";
import { beforeAll, describe, expect, test } from "vitest";
import { Availability, Booking } from "@/models";
import { Client, connect, day, newAdmin, newBooking, newFamily, newNeighborhood, newSitter, waitForEmail } from "./helpers";

type Family = Awaited<ReturnType<typeof newFamily>>;
type Sitter = Awaited<ReturnType<typeof newSitter>>;
let family: Family, otherFamily: Family, waitingFamily: Family, farFamily: Family;
let sitter: Sitter, waitingSitter: Sitter, farSitter: Sitter;
let admin: Awaited<ReturnType<typeof newAdmin>>;

beforeAll(async () => {
  await connect();
  const [here, there] = await Promise.all([newNeighborhood(), newNeighborhood()]);
  const at = { neighborhood: here._id };
  const away = { neighborhood: there._id };
  [family, otherFamily, waitingFamily, farFamily] = await Promise.all([
    newFamily(at), newFamily(at), newFamily({ ...at, status: "pending" }), newFamily(away),
  ]);
  [sitter, waitingSitter, farSitter, admin] = await Promise.all([
    newSitter(at), newSitter({ ...at, status: "pending" }), newSitter(away), newAdmin(),
  ]);
});

const request = (s: Sitter, over: object = {}) => ({
  providerId: String(s.provider._id), date: day(9), startTime: "10:00", endTime: "12:00", serviceCategory: "1 Kid", ...over,
});

const act = (who: { client: Client }, id: unknown, action: string) => who.client.request("PATCH", `/api/bookings/${id}`, { action });

describe("asking for a booking", () => {
  const ask = (who: { client: Client }, body: object) => who.client.request("POST", "/api/bookings", body);

  test("works for an approved family and keeps the rate and note", async () => {
    const res = await ask(family, request(sitter, { date: day(20), note: "Side door" }));
    expect(res.status).toBe(201);
    expect(await Booking.findById(res.json.id).lean()).toMatchObject({ status: "pending", rate: 15, note: "Side door" });
    await waitForEmail(sitter.user.email, /New babysitting request/);
  });

  test.each([
    ["a visitor", 401, () => ask({ client: new Client() }, request(sitter))],
    ["a sitter", 403, () => ask(sitter, request(sitter))],
    ["an admin", 403, () => ask(admin, request(sitter))],
    ["a family that isn't approved", 403, () => ask(waitingFamily, request(sitter))],
    ["a family from another neighborhood", 404, () => ask(farFamily, request(sitter))],
    ["anyone asking a sitter who isn't approved", 404, () => ask(family, request(waitingSitter))],
    ["anyone asking a sitter who lives elsewhere", 404, () => ask(family, request(farSitter))],
    ["a date in the past", 400, () => ask(family, request(sitter, { date: day(-1) }))],
    ["a date that doesn't exist", 400, () => ask(family, request(sitter, { date: "2027-02-31" }))],
    ["an end before the start", 400, () => ask(family, request(sitter, { startTime: "12:00", endTime: "10:00" }))],
    ["care the sitter has no rate for", 400, () => ask(family, request(sitter, { serviceCategory: "2 Pets" }))],
    ["hours the sitter isn't free", 409, () => ask(family, request(sitter, { startTime: "07:00" }))],
    ["a made-up id", 400, () => ask(family, request(sitter, { providerId: { $ne: null } }))],
    ["a body that isn't JSON", 400, () => family.client.request("POST", "/api/bookings", "{oops")],
  ] as const)("is refused for %s (%i)", async (_label, status, send) => {
    const res = await send();
    expect(res.status).toBe(status);
    expect(res.json.error).toEqual(expect.any(String));
  });

  test("respects a sitter's time off, and only those hours", async () => {
    await Availability.create({ provider: sitter.provider._id, kind: "exclusion", date: day(21), startTime: "10:00", endTime: "12:00" });
    expect((await ask(family, request(sitter, { date: day(21), startTime: "11:00", endTime: "13:00" }))).status).toBe(409);
    expect((await ask(family, request(sitter, { date: day(21), startTime: "12:00", endTime: "13:00" }))).status).toBe(201);
  });

  test("never gives one hour to two families", async () => {
    const both = await Promise.all([family, otherFamily].map((f) => ask(f, request(sitter, { date: day(22) }))));
    expect(both.filter((r) => r.status === 201).length).toBeLessThanOrEqual(1);
    expect(await Booking.countDocuments({ provider: sitter.provider._id, date: day(22) })).toBeLessThanOrEqual(1);
  });
});

describe("answering and cancelling", () => {
  test("only the sitter who was asked can accept", async () => {
    const b = await newBooking(family, sitter);
    expect((await act({ client: new Client() }, b._id, "accept")).status).toBe(401);
    expect((await act(family, b._id, "accept")).status).toBe(403);
    expect((await act(otherFamily, b._id, "cancel")).status).toBe(404);
    expect((await act(farSitter, b._id, "accept")).status).toBe(404);
    expect((await act(sitter, b._id, "accept")).status).toBe(200);
    expect((await act(sitter, b._id, "deny")).status).toBe(409);
    const saved = await Booking.findById(b._id).lean();
    expect(saved).toMatchObject({ status: "accepted", history: [{ status: "accepted", by: "provider" }] });
    await waitForEmail(family.user.email, /confirmed/);
  });

  test("requests in the past can't be accepted, finished bookings can't be cancelled", async () => {
    const [old, done, denied] = await Promise.all([
      newBooking(family, sitter, { date: day(-3) }),
      newBooking(family, sitter, { date: day(-4), status: "accepted" }),
      newBooking(family, sitter, { date: day(12), status: "denied" }),
    ]);
    expect((await act(sitter, old._id, "accept")).status).toBe(409);
    expect((await act(family, done._id, "cancel")).status).toBe(409);
    expect((await act(family, denied._id, "cancel")).status).toBe(409);
  });

  test("a sitter can't accept two bookings at the same time", async () => {
    await newBooking(family, sitter, { date: day(13), status: "accepted" });
    const second = await newBooking(otherFamily, sitter, { date: day(13), startTime: "18:00", endTime: "20:00" });
    expect((await act(sitter, second._id, "accept")).status).toBe(409);
  });

  test("a malformed or unknown id is a 404", async () => {
    expect((await act(sitter, "nonsense", "accept")).status).toBe(404);
    expect((await act(sitter, new Types.ObjectId(), "accept")).status).toBe(404);
  });
});

describe("what each page shows", () => {
  test("a declined request stays visible with a link to other sitters, and an unanswered one expires", async () => {
    await newBooking(otherFamily, sitter, { date: day(14), status: "denied" });
    await newBooking(otherFamily, sitter, { date: day(-2), startTime: "09:00", endTime: "11:00" });
    const declined = (await otherFamily.client.open("/home/customer/bookings?tab=declined")).text;
    expect(declined).toContain("Declined");
    expect(declined).toContain("No answer");
    expect(declined).toContain("9 AM to 11 AM");
    expect(declined).toContain(`/home/customer/find?date=${day(14)}`);
    const requested = (await otherFamily.client.open("/home/customer/bookings?tab=requested")).text;
    expect(requested).not.toContain("9 AM to 11 AM");
  });

  test("house notes reach a sitter only after they accept", async () => {
    const { _id: neighborhood } = await newNeighborhood();
    const [f, s] = await Promise.all([newFamily({ neighborhood }), newSitter({ neighborhood })]);
    const b = await newBooking(f, s);
    expect((await s.client.open("/home/provider/bookings?tab=requests")).text).not.toContain("under the frog");
    await act(s, b._id, "accept");
    expect((await s.client.open("/home/provider/bookings")).text).toContain("under the frog");
    await Booking.updateOne({ _id: b._id }, { $set: { date: day(-1) } });
    const past = (await s.client.open("/home/provider/bookings?tab=past")).text;
    expect(past).toContain("Fern T.");
    expect(past).not.toContain("under the frog");
  });

  test("the dashboard shows the latest past bookings", async () => {
    const { _id: neighborhood } = await newNeighborhood();
    const [f, s] = await Promise.all([newFamily({ neighborhood }), newSitter({ neighborhood })]);
    await Promise.all([1, 2, 3, 4, 5, 6].map((h) => newBooking(f, s, { date: day(-h * 7), startTime: `0${h}:11`, endTime: "10:00", status: "accepted" })));
    const { text } = await f.client.open("/home/customer");
    for (const h of [1, 2, 3, 4]) expect(text).toContain(`>${h}:11 AM to 10 AM<`);
    for (const h of [5, 6]) expect(text).not.toContain(`>${h}:11 AM to 10 AM<`);
  });

  test("families waiting for approval see totals but no sitters", async () => {
    const find = await waitingFamily.client.open("/home/customer/find");
    expect(find.text).toContain("waiting to join");
    expect(find.text).toContain("sitter");
    expect(find.text).not.toContain("Sid Tester");
    expect((await family.client.open("/home/customer/find")).text).toContain("Sid Tester");
  });
});
