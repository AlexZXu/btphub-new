import { describe, expect, test } from "vitest";
import { applyAction, estimateCost, hasEnded, shownStatus, type BookingStatus } from "@/lib/booking-rules";

const b = (status: BookingStatus) => ({ status, date: "2027-01-05", startTime: "16:00", endTime: "19:00" });
const before = { date: "2027-01-05", time: "15:59" };
const during = { date: "2027-01-05", time: "17:00" };
const after = { date: "2027-01-05", time: "19:00" };

describe("answering a request", () => {
  test("the sitter can accept or decline before it starts", () => {
    expect(applyAction(b("pending"), "accept", "provider", before)).toEqual({ status: "accepted" });
    expect(applyAction(b("pending"), "deny", "provider", before)).toEqual({ status: "denied" });
  });
  test("the family can't answer its own request", () => {
    expect(applyAction(b("pending"), "accept", "customer", before)).toMatchObject({ code: 403 });
  });
  test("nobody can answer once it has started", () => {
    expect(applyAction(b("pending"), "accept", "provider", during)).toMatchObject({ code: 409 });
    expect(shownStatus(b("pending"), during)).toBe("expired");
  });
  test.each(["accepted", "denied", "cancelled"] as const)("a request that is already %s can't be answered again", (s) => {
    expect(applyAction(b(s), "accept", "provider", before)).toMatchObject({ code: 409 });
  });
});

describe("cancelling", () => {
  test.each(["customer", "provider"] as const)("the %s can cancel before it starts", (who) => {
    expect(applyAction(b("accepted"), "cancel", who, before)).toEqual({ status: "cancelled" });
  });
  test.each(["denied", "cancelled"] as const)("a %s booking can't be cancelled", (s) => {
    expect(applyAction(b(s), "cancel", "customer", before)).toMatchObject({ code: 409 });
  });
  test("a booking that has started or finished can't be cancelled", () => {
    expect(applyAction(b("accepted"), "cancel", "customer", during)).toMatchObject({ code: 409 });
    expect(applyAction(b("accepted"), "cancel", "customer", after)).toMatchObject({ code: 409 });
  });
});

test("a booking is over at its end time", () => {
  expect(hasEnded(b("accepted"), during)).toBe(false);
  expect(hasEnded(b("accepted"), after)).toBe(true);
});

test("the estimate counts half hours", () => {
  expect(estimateCost({ startTime: "16:00", endTime: "18:30" }, 15)).toBe(37.5);
});
