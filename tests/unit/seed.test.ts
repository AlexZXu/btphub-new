import { describe, expect, test } from "vitest";
import { CROWD, SEED_EMAILS } from "@/lib/seed";
import { makeCrowd } from "@/lib/seed-data/crowd";

const sitters = CROWD.flatMap((g) => g.sitters);
const everyone = CROWD.flatMap((g) => [...g.families, ...g.sitters]).map((m) => m.name.join(" "));

describe("sample members", () => {
  test("every neighborhood outside the cast's gets sitters and families", () => {
    expect(CROWD.length).toBeGreaterThan(150);
    for (const g of CROWD) {
      expect(g.sitters.length).toBeGreaterThanOrEqual(2);
      expect(g.families.length).toBeGreaterThanOrEqual(2);
      expect(new Set(g.sitters.map((s) => s.bio)).size).toBe(g.sitters.length);
    }
  });

  test("nobody shares a name, and every email is known to db:fill", () => {
    expect(new Set(everyone).size).toBe(everyone.length);
    for (const name of everyone) expect(SEED_EMAILS).toContain(`${name.replace(" ", ".")}@email.com`.toLowerCase());
    expect(SEED_EMAILS.size).toBeGreaterThan(everyone.length + 80); // the cast didn't lose anyone to a clash
  });

  test("the same places give the same people", () => {
    const places = CROWD.slice(0, 5).map((g) => g.neighborhood);
    expect(makeCrowd(places, [])).toEqual(makeCrowd(places, []));
  });

  test("bookings fit the sitter's hours and the kids' ages, and never overlap", () => {
    for (const g of CROWD) {
      expect(new Set(g.bookings.map((b) => b.weeks)).size).toBe(g.bookings.length);
      for (const b of g.bookings) {
        expect(b.sitter.hours).toContainEqual(b.hours);
        expect(Math.min(...b.family.kidsAges)).toBeGreaterThanOrEqual(b.sitter.minKidAge);
        // "The one before next Friday" can be today, so reviews start two weeks back.
        if (b.review) expect(b.weeks).toBeLessThanOrEqual(-2);
      }
    }
    for (const s of sitters) {
      expect(s.rates[0]).toBeGreaterThanOrEqual(12);
      for (const [day, start, end] of s.hours) {
        expect(s.hours.filter(([d, from, to]) => d === day && from < end && to > start)).toHaveLength(1);
      }
    }
  });
});
