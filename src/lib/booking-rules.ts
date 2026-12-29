import type { Moment } from "@/lib/time";

export type BookingStatus = "pending" | "accepted" | "denied" | "cancelled";
export type BookingAction = "accept" | "deny" | "cancel";
export type Party = "customer" | "provider";

interface Times {
  date: string;
  startTime: string;
  endTime: string;
}

export const hasStarted = (b: Times, now: Moment) =>
  b.date < now.date || (b.date === now.date && b.startTime <= now.time);

export const hasEnded = (b: Times, now: Moment) =>
  b.date < now.date || (b.date === now.date && b.endTime <= now.time);

/** A request nobody answered in time is expired. It is worked out here, never stored. */
export function shownStatus(b: Times & { status: BookingStatus }, now: Moment): BookingStatus | "expired" {
  return b.status === "pending" && hasStarted(b, now) ? "expired" : b.status;
}

const RESULT = { accept: "accepted", deny: "denied", cancel: "cancelled" } as const;

/** What a booking becomes when `who` takes `action`, or why they can't. */
export function applyAction(
  b: Times & { status: BookingStatus },
  action: BookingAction,
  who: Party,
  now: Moment,
): { status: BookingStatus } | { error: string; code: 403 | 409 } {
  if (action !== "cancel" && who !== "provider") {
    return { error: "Only the sitter can accept or decline a request.", code: 403 };
  }
  const status = shownStatus(b, now);
  if (status === "expired") return { error: "This request expired before it was answered.", code: 409 };
  if (action !== "cancel" && status !== "pending") {
    return { error: "This request has already been answered.", code: 409 };
  }
  if (action === "cancel") {
    if (status !== "pending" && status !== "accepted") {
      return { error: "This booking is already closed.", code: 409 };
    }
    if (hasStarted(b, now)) return { error: "This booking has already started.", code: 409 };
  }
  return { status: RESULT[action] };
}

export function hoursBetween(startTime: string, endTime: string): number {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return (minutes(endTime) - minutes(startTime)) / 60;
}

export const estimateCost = (b: Pick<Times, "startTime" | "endTime">, rate: number) =>
  Math.round(hoursBetween(b.startTime, b.endTime) * rate * 100) / 100;
