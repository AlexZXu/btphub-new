import { writeFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, expect, inject, test } from "vitest";
import { Booking, Customer, Neighborhood, Notification, Review, User } from "@/models";
import { connect, day, newAdmin, newBooking, newFamily, newNeighborhood, newSitter, PASSWORD, randomIp, unique } from "./helpers";

const baseUrl = inject("baseUrl");
let browser: Browser;

beforeAll(async () => {
  await connect();
  browser = await chromium.launch({ channel: "chrome" });
});
afterAll(async () => {
  writeFileSync(inject("clockFile"), "0");
  await browser?.close();
});

const problems: string[] = [];
async function visitor(): Promise<Page> {
  const context = await browser.newContext({ baseURL: baseUrl, extraHTTPHeaders: { "x-forwarded-for": randomIp() } });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (err) => problems.push(`${page.url()}: ${err.message}`));
  return page;
}

async function logIn(page: Page, email: string, from = "") {
  await page.goto(`/login${from}`, { waitUntil: "networkidle" });
  await page.fill("#email", email);
  await page.fill("#password", PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => url.pathname !== "/login");
}

const [year, month, date] = day(1).split("-").map(Number);
const niceDate = `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1]}. ${date}, ${year}`;

test.concurrent("family: signs up, gets approved, books, the sitter says yes, and leaves a review", async () => {
  const neighborhood = await newNeighborhood();
  const [neighbor, sitter] = await Promise.all([newFamily({ neighborhood: neighborhood._id }), newSitter({ neighborhood: neighborhood._id })]);
  const email = `flow-${unique()}@test.example`;

  // Sign up
  const family = await visitor();
  await family.goto(`/signup?role=customer&nbh=${neighborhood._id}`, { waitUntil: "networkidle" });
  await family.locator(".role-card--care").click();
  await family.fill("#su-email", email);
  await family.fill("#su-first", "Robin");
  await family.fill("#su-last", "Vale");
  await family.getByRole("button", { name: "Continue" }).click();
  await family.fill("#su-password", PASSWORD);
  await family.fill("#su-confirm", PASSWORD);
  await family.getByRole("button", { name: "Continue" }).click();
  await family.fill("#su-street", "9 Test St");
  await family.fill("#su-city", "Atlanta");
  await family.fill("#su-zip", "30399");
  await family.getByRole("button", { name: "Continue" }).click();
  await family.getByRole("button", { name: /join/i }).click();
  await family.getByRole("link", { name: "Go to Your Page" }).click();
  await family.getByText(`waiting to join ${neighborhood.name}`).waitFor();

  // A neighbor approves them
  const approver = await visitor();
  await logIn(approver, neighbor.user.email);
  await approver.getByRole("link", { name: "Robin Vale is waiting" }).click();
  await approver.getByRole("button", { name: "Approve" }).click();
  await approver.getByText("Nobody is waiting to join").waitFor();

  // Book
  await family.goto(`/home/customer/find?date=${day(1)}&start=10:00&end=12:00`, { waitUntil: "networkidle" });
  await family.getByRole("button", { name: "Book", exact: true }).click();
  await family.locator(".modal select").first().selectOption("1 Kid");
  await family.fill("#booking-note", "Two kids' books by the bed");
  await family.getByText("About $30.00").waitFor();
  await family.getByRole("button", { name: "Submit Request" }).click();
  await family.getByText("Request sent").waitFor();

  // The sitter accepts
  const sitterPage = await visitor();
  await logIn(sitterPage, sitter.user.email);
  await sitterPage.getByRole("button", { name: "Notifications, 1 new" }).click();
  await sitterPage.locator("#notifications a").click();
  await sitterPage.getByRole("button", { name: "Accept/Deny" }).click();
  await sitterPage.getByText("Two kids' books by the bed").waitFor();
  await sitterPage.getByRole("button", { name: "Accept", exact: true }).click();
  await sitterPage.getByText("No bookings here yet").waitFor();

  await family.goto("/home/customer/bookings");
  await family.getByText(niceDate).waitFor();
  await family.getByText("Confirmed").waitFor();

  // Two days later
  writeFileSync(inject("clockFile"), String(2 * 24 * 3600_000));
  await family.goto("/home/customer/bookings?tab=past", { waitUntil: "networkidle" });
  await family.getByRole("button", { name: "Leave a review" }).click();
  await family.locator(".stars label").nth(4).click();
  await family.fill("#review-text", "Great evening");
  await family.getByRole("button", { name: "Post Review" }).click();
  await family.getByLabel("You gave 5 of 5 stars").waitFor();
  writeFileSync(inject("clockFile"), "0");

  const user = await User.findOne({ email });
  const customer = await Customer.findOne({ user: user!._id });
  const review = await Review.findOne({ customer: customer!._id });
  expect(review).toMatchObject({ rating: 5, text: "Great evening" });
  expect(await Booking.findById(review!.booking).lean()).toMatchObject({ status: "accepted", rate: 15 });

  await approver.goto("/home/customer/find", { waitUntil: "networkidle" });
  await approver.getByText("★ 5.0 (1)").waitFor();
});

test.concurrent("sitter: edits a profile, takes an afternoon off, and sees why a request failed", async () => {
  const neighborhood = await newNeighborhood();
  const sitter = await newSitter({ neighborhood: neighborhood._id });
  const page = await visitor();
  await logIn(page, sitter.user.email, "?from=//evil.example");
  expect(new URL(page.url()).host).toBe(new URL(baseUrl).host);

  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "Edit Profile" }).click();
  await page.fill("#headline", "Free most Sundays");
  await page.getByLabel("Reading").check();
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.getByRole("button", { name: "Public Profile" }).click();
  await page.getByText("Free most Sundays").waitFor();

  await page.goto("/home/provider/availabilities?tab=exclusion", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add time off" }).click();
  await page.locator('.modal input[type="date"]').fill(day(30));
  const add = page.locator(".modal").getByRole("button", { name: "Add", exact: true });
  await add.click();
  await page.getByText("Please enter a valid time block.").waitFor();

  // A failed save shows its reason and doesn't pretend it worked.
  await page.goto("/home/provider/profile", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Update Preferred Rates" }).click();
  await page.getByPlaceholder("$/hr").first().fill("900");
  await page.getByRole("button", { name: "Submit" }).click();
  await page.getByText("Rates can go up to $200 an hour.").waitFor();
});

test.concurrent("admin: approves a newcomer and adds a neighborhood", async () => {
  const neighborhood = await newNeighborhood();
  const [admin, newcomer] = await Promise.all([newAdmin(), newFamily({ neighborhood: neighborhood._id, status: "pending" })]);
  const page = await visitor();
  await logIn(page, admin.user.email);
  await page.getByRole("link", { name: "Waiting to Join" }).click();
  const row = page.locator(".join-row", { hasText: neighborhood.name });
  await row.getByRole("button", { name: "Approve" }).click();
  await row.waitFor({ state: "detached" });
  expect(await Customer.findById(newcomer.customer._id).lean()).toMatchObject({ status: "active" });

  const name = `Added ${unique()}`;
  await page.goto("/admin/neighborhoods", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "New Community" }).click();
  await page.getByPlaceholder("Enter Name").fill(name);
  await page.getByPlaceholder("Enter City").fill("Decatur");
  await page.getByPlaceholder("Enter Zip").fill("30030");
  await page.locator(".modal select").selectOption("GA");
  await page.getByRole("button", { name: "Create Neighborhood" }).click();
  await page.getByText(name).first().waitFor();
  expect(await Neighborhood.exists({ name })).not.toBeNull();
});

test.concurrent("phone: every member page fits the screen, and reading notifications clears the count", async () => {
  const neighborhood = await newNeighborhood();
  const [family, sitter] = await Promise.all([newFamily({ neighborhood: neighborhood._id }), newSitter({ neighborhood: neighborhood._id })]);
  await newBooking(family, sitter);
  await Notification.create({ user: sitter.user._id, type: "booking", text: "Fern asked you to sit.", href: "/home/provider/pending" });

  await Promise.all(
    ([
      [family, "customer", ["", "/find", "/bookings?tab=requested", "/schedule", "/neighbors", "/profile"]],
      [sitter, "provider", ["", "/bookings?tab=requests", "/availabilities", "/schedule", "/profile"]],
    ] as const).map(async ([member, role, paths]) => {
      const page = await visitor();
      await page.setViewportSize({ width: 390, height: 844 });
      await logIn(page, member.user.email);
      for (const path of paths) {
        await page.goto(`/home/${role}${path}`);
        await page.locator("h1").waitFor();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), role + path).toBe(390);
      }
      if (role === "customer") return;

      // The link in an older notification still leads to the requests.
      await page.getByRole("link", { name: "Bookings 1 waiting for you" }).waitFor();
      await page.getByRole("button", { name: "Notifications, 1 new" }).click();
      await page.getByRole("link", { name: "Fern asked you to sit." }).click();
      await page.waitForURL("**/home/provider/bookings?tab=requests");
      await page.getByRole("button", { name: "Accept/Deny" }).waitFor();
      await page.getByRole("button", { name: "Notifications", exact: true }).waitFor();
      expect(await Notification.countDocuments({ user: sitter.user._id, readAt: null })).toBe(0);
    }),
  );
});

test.concurrent("the contact form doesn't say thanks when it fails", async () => {
  const page = await visitor();
  await page.goto("/contact", { waitUntil: "networkidle" });
  await page.route("**/api/contact", (route) => route.abort());
  await page.getByPlaceholder("Your name").fill("A");
  await page.getByPlaceholder("Your email").fill("a@test.example");
  await page.getByPlaceholder("What is this about?").fill("Hi");
  await page.getByPlaceholder("Your message here...").fill("Hello");
  await page.getByRole("button", { name: "Send Message" }).click();
  await page.getByText("We couldn't reach BTPHub").waitFor();
  expect(await page.getByText("Thanks").count()).toBe(0);
});

test("no page threw an error along the way", () => {
  expect(problems).toEqual([]);
});
