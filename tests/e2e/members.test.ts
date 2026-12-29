import { beforeAll, describe, expect, test } from "vitest";
import { Customer, Provider, User } from "@/models";
import { Client, connect, day, emailsTo, linkIn, newAdmin, newFamily, newNeighborhood, newSitter, PASSWORD, unique, waitForEmail } from "./helpers";

type Family = Awaited<ReturnType<typeof newFamily>>;
type Sitter = Awaited<ReturnType<typeof newSitter>>;
let family: Family, otherFamily: Family, waitingFamily: Family, farFamily: Family;
let sitter: Sitter;
let admin: Awaited<ReturnType<typeof newAdmin>>;

beforeAll(async () => {
  await connect();
  const [here, there] = await Promise.all([newNeighborhood(), newNeighborhood()]);
  const at = { neighborhood: here._id };
  const away = { neighborhood: there._id };
  [family, otherFamily, waitingFamily, farFamily] = await Promise.all([
    newFamily(at), newFamily(at), newFamily({ ...at, status: "pending" }), newFamily(away),
  ]);
  [sitter, admin] = await Promise.all([
    newSitter(at), newAdmin(),
  ]);
});

describe("joining a neighborhood", () => {
  const newcomer = async (role: "customer" | "provider" = "customer") => {
    const neighborhood = family.customer.neighborhood;
    return role === "customer" ? newFamily({ neighborhood, status: "pending" }) : newSitter({ neighborhood, status: "pending" });
  };
  const decide = (who: { client: Client }, member: { user: { _id: unknown } }, action = "approve") =>
    who.client.request("PATCH", `/api/members/${member.user._id}`, { action });

  test("an approved family can approve a neighbor, who can then use the site without logging in again", async () => {
    const person = await newcomer();
    expect((await decide(family, person)).status).toBe(200);
    expect(await Customer.findOne({ user: person.user._id }).lean()).toMatchObject({ status: "active", decidedBy: family.user._id });
    expect((await person.client.open("/home/customer/find")).text).toContain("Sid Tester");
    await waitForEmail(person.user.email, /in$/);
    expect((await decide(family, person, "decline")).status).toBe(404);
  });

  test("an admin can decide anywhere", async () => {
    const person = await newcomer("provider");
    expect((await decide(admin, person, "decline")).status).toBe(200);
    expect(await Provider.findOne({ user: person.user._id }).lean()).toMatchObject({ status: "declined" });
    expect((await person.client.open("/home/provider")).text).toContain("approved");
  });

  test("nobody else can", async () => {
    const person = await newcomer();
    expect((await decide({ client: new Client() }, person)).status).toBe(401);
    expect((await decide(sitter, person)).status).toBe(403);
    expect((await decide(waitingFamily, person)).status).toBe(403);
    expect((await decide(waitingFamily, waitingFamily)).status).toBe(403);
    expect((await decide(farFamily, person)).status).toBe(404);
    expect(await Customer.findOne({ user: person.user._id }).lean()).toMatchObject({ status: "pending" });
  });

  test("signing up tells the neighbors and confirms the email", async () => {
    const email = `signup-${unique()}@test.example`;
    const body = {
      role: "customer", email: email.toUpperCase(), firstName: "New", lastName: "Neighbor", password: PASSWORD,
      streetAddress: "3 Test St", city: "Atlanta", zip: "30399", neighborhoodId: String(family.customer.neighborhood),
    };
    const c = new Client();
    expect((await c.request("POST", "/api/auth/signup", body)).status).toBe(201);
    expect((await c.request("POST", "/api/auth/signup", body)).status).toBe(409);
    expect((await c.open("/home/customer")).text).toContain("waiting to join");
    await waitForEmail(family.user.email, /wants to join/);
    expect(emailsTo(farFamily.user.email).some((m) => /wants to join/.test(m.subject))).toBe(false);

    const page = await new Client().open(linkIn((await waitForEmail(email, /Confirm/)).text));
    expect(page.text).toContain("Email Confirmed");
    expect(await User.findOne({ email }).lean()).toMatchObject({ emailConfirmed: true, role: "customer" });
  });

  test("you can't sign up as an admin, or as a sitter under 13", async () => {
    const base = {
      email: `x-${unique()}@test.example`, firstName: "A", lastName: "B", password: PASSWORD,
      streetAddress: "3 Test St", city: "Atlanta", zip: "30399", neighborhoodId: String(family.customer.neighborhood),
    };
    const c = new Client();
    expect((await c.request("POST", "/api/auth/signup", { ...base, role: "admin" })).status).toBe(400);
    expect((await c.request("POST", "/api/auth/signup", { ...base, role: "provider", birthday: day(-365 * 12) })).status).toBe(400);
    expect(await User.exists({ email: base.email })).toBeNull();
  });
});
