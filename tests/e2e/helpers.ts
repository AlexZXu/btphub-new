import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import dayjs from "dayjs";
import mongoose from "mongoose";
import { inject } from "vitest";
import { localNow } from "@/lib/time";
import { Availability, Booking, Customer, Neighborhood, Provider, User, type IBooking } from "@/models";

export const PASSWORD = "Testing1!";
const passwordHash = bcrypt.hashSync(PASSWORD, 4);
const baseUrl = inject("baseUrl");

export async function connect() {
  const uri = inject("mongoUri");
  if (!uri.startsWith("mongodb://127.0.0.1")) throw new Error("Refusing to test against a database that isn't local.");
  if (mongoose.connection.readyState !== 1) await mongoose.connect(uri);
}

let counter = 0;
export const unique = () => `${process.pid}-${Date.now().toString(36)}-${++counter}`;
export const randomIp = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 256)).join(".")}`;

/** A visitor with their own cookies and address. */
export class Client {
  cookies = new Map<string, string>();
  ip = randomIp();

  async request(method: string, path: string, body?: unknown) {
    const res = await fetch(new URL(path, baseUrl), {
      method,
      redirect: "manual",
      headers: {
        "x-forwarded-for": this.ip,
        cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; "),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    for (const line of res.headers.getSetCookie()) {
      const [, name, value] = line.match(/^([^=]+)=([^;]*)/)!;
      if (value) this.cookies.set(name, value);
      else this.cookies.delete(name);
    }
    const text = await res.text();
    let json: Record<string, unknown> = {};
    try {
      json = JSON.parse(text);
    } catch {
      // a page or a redirect
    }
    const location = res.headers.get("location");
    return {
      status: res.status,
      // React puts comments between pieces of text: "Sid<!-- --> <!-- -->Tester".
      text: text.replaceAll("<!-- -->", ""),
      json,
      location: location ? new URL(location, baseUrl) : null,
    };
  }

  /** Opens a page the way a browser would. Fails on a redirect loop. */
  async open(path: string) {
    const trail = [path];
    for (let hops = 0; hops < 6; hops++) {
      const res = await this.request("GET", trail[trail.length - 1]);
      if (!res.location) return { ...res, trail };
      trail.push(res.location.pathname + res.location.search);
    }
    throw new Error(`Redirect loop: ${trail.join(" -> ")}`);
  }

  async login(email: string, password = PASSWORD) {
    const res = await this.request("POST", "/api/auth/login", { email, password });
    if (res.status !== 200) throw new Error(`Could not log in as ${email}: ${res.status} ${res.text}`);
    return this;
  }
}

export async function newNeighborhood() {
  return Neighborhood.create({ name: `Test ${unique()}`, city: "Atlanta", stateCode: "GA", zip: "30399" });
}

type Options = { neighborhood: mongoose.Types.ObjectId; status?: "pending" | "active" | "declined" };

async function newUser(role: "customer" | "provider" | "admin", firstName: string) {
  return User.create({ email: `${role}-${unique()}@test.example`, passwordHash, firstName, lastName: "Tester", role, emailConfirmed: true });
}

export async function newAdmin() {
  const user = await newUser("admin", "Admin");
  return { user, client: await new Client().login(user.email) };
}

export async function newFamily({ neighborhood, status = "active" }: Options) {
  const user = await newUser("customer", "Fern");
  const customer = await Customer.create({
    user: user._id, neighborhood, status, streetAddress: "1 Test St", city: "Atlanta", zip: "30399", houseNotes: "The key is under the frog.",
  });
  return { user, customer, client: await new Client().login(user.email) };
}

/** Free every day from 08:00 to 22:00, $15 for one kid. */
export async function newSitter({ neighborhood, status = "active" }: Options) {
  const user = await newUser("provider", "Sid");
  const provider = await Provider.create({
    user: user._id, neighborhood, status, streetAddress: "2 Test St", city: "Atlanta", zip: "30399",
    birthday: "2010-01-01", startDate: "2025-01-01", rates: [{ serviceType: "1 Kid", rate: 15 }],
  });
  await Availability.insertMany(
    [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      provider: provider._id, kind: "recurring", weekday, repeats: "weekly", startDate: day(-60), endDate: day(120), startTime: "08:00", endTime: "22:00",
    })),
  );
  return { user, provider, client: await new Client().login(user.email) };
}

/** The real date in Atlanta plus `offset` days. Tests stay a week or more out, since one of them moves the server's clock. */
export const day = (offset: number) => dayjs(localNow(Date.now()).date).add(offset, "day").format("YYYY-MM-DD");

export async function newBooking(
  family: Awaited<ReturnType<typeof newFamily>>,
  sitter: Awaited<ReturnType<typeof newSitter>>,
  fields: Partial<IBooking> = {},
) {
  return Booking.create({
    customer: family.customer._id, provider: sitter.provider._id, neighborhood: family.customer.neighborhood,
    date: day(10), startTime: "16:00", endTime: "19:00", serviceCategory: "1 Kid", status: "pending", rate: 15, ...fields,
  });
}

export const emailsTo = (address: string): { subject: string; text: string }[] =>
  readFileSync(inject("outbox"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((m) => m.to === address);

/** Emails can go out just after the response does. */
export async function waitForEmail(address: string, subject: RegExp) {
  for (let i = 0; i < 50; i++) {
    const found = emailsTo(address).find((m) => subject.test(m.subject));
    if (found) return found;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`No email to ${address} matching ${subject}`);
}

/** The path of the first link in an email. */
export const linkIn = (text: string) => {
  const url = new URL(text.match(/https?:\/\/\S+/)![0]);
  return url.pathname + url.search;
};
