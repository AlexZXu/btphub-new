import { Types } from "mongoose";
import { describe, expect, test } from "vitest";
import { coversWindow, expandRules } from "@/lib/schedule";
import type { IAvailability } from "@/models";

const rule = (r: Partial<IAvailability>) =>
  ({ _id: new Types.ObjectId(), startTime: "15:30", endTime: "21:00", ...r }) as IAvailability;
// 2027-01-05 is a Tuesday.
const tuesdays = rule({ kind: "recurring", weekday: 2, repeats: "weekly", startDate: "2027-01-01", endDate: "2027-02-28" });
const times = (rules: IAvailability[], from = "2027-01-01", to = "2027-01-31") =>
  expandRules(rules, from, to).map((s) => `${s.date} ${s.startTime}-${s.endTime}`);

describe("repeating hours", () => {
  test("weekly rules land on every matching weekday", () => {
    expect(times([tuesdays])).toEqual([5, 12, 19, 26].map((d) => `2027-01-${String(d).padStart(2, "0")} 15:30-21:00`));
  });

  test("biweekly rules skip every other week, whichever day you start looking", () => {
    const biweekly = { ...tuesdays, repeats: "biweekly" } as IAvailability;
    expect(times([biweekly]).map((t) => t.slice(8, 10))).toEqual(["05", "19"]);
    expect(times([biweekly], "2027-01-10").map((t) => t.slice(8, 10))).toEqual(["19"]);
  });

  test("rules stop at their end date", () => {
    expect(times([{ ...tuesdays, endDate: "2027-01-12" } as IAvailability])).toHaveLength(2);
  });

  test("weekdays hold across the clock change in March", () => {
    const sundays = rule({ kind: "recurring", weekday: 0, repeats: "weekly", startDate: "2027-03-01", endDate: "2027-03-31" });
    expect(times([sundays], "2027-03-01", "2027-03-31").map((t) => t.slice(8, 10))).toEqual(["07", "14", "21", "28"]);
  });
});

describe("time off", () => {
  const off = (startTime: string, endTime: string) => rule({ kind: "exclusion", date: "2027-01-05", startTime, endTime });

  test("takes out only its own hours", () => {
    expect(times([tuesdays, off("15:30", "18:00")])[0]).toBe("2027-01-05 18:00-21:00");
  });

  test("in the middle of a slot leaves both ends", () => {
    expect(times([tuesdays, off("17:00", "18:00")]).slice(0, 2)).toEqual(["2027-01-05 15:30-17:00", "2027-01-05 18:00-21:00"]);
  });

  test("over the whole slot removes it", () => {
    expect(times([tuesdays, off("12:00", "23:00")])[0]).toBe("2027-01-12 15:30-21:00");
  });

  test("next to a slot changes nothing", () => {
    expect(times([tuesdays, off("12:00", "15:30")])[0]).toBe("2027-01-05 15:30-21:00");
  });

  test("a booking can't span it", () => {
    const slots = expandRules([tuesdays, off("17:00", "18:00")], "2027-01-05", "2027-01-05");
    expect(coversWindow(slots, "2027-01-05", "16:00", "17:00")).toBe(true);
    expect(coversWindow(slots, "2027-01-05", "16:30", "18:30")).toBe(false);
  });
});
