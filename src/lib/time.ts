import { readFileSync } from "node:fs";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

// Bookings are stored as local dates and times. Servers usually run on UTC,
// where "today" turns over at 7 or 8 PM in Atlanta.
const ZONE = "America/New_York";

/** The browser tests move this clock forward to finish a booking. Ignored in production. */
function testOffsetMs(): number {
  if (process.env.NODE_ENV === "production" || !process.env.TEST_CLOCK_FILE) return 0;
  try {
    return Number(readFileSync(process.env.TEST_CLOCK_FILE, "utf8")) || 0;
  } catch {
    return 0;
  }
}

export interface Moment {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
}

export function localNow(at: number = Date.now() + testOffsetMs()): Moment {
  const [date, time] = dayjs(at).tz(ZONE).format("YYYY-MM-DD HH:mm").split(" ");
  return { date, time };
}

/** Today's date in Atlanta, optionally some days away. */
export function today(offsetDays = 0): string {
  return dayjs(localNow().date).add(offsetDays, "day").format("YYYY-MM-DD");
}

export function yearsSince(date: string): number {
  return Math.max(0, dayjs(localNow().date).diff(date, "year"));
}
