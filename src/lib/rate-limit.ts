import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/api-error";
import { RateLimit } from "@/models";

export const clientIp = (req: NextRequest) =>
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

/** Throws a 429 once `key` has been used more than `max` times in the current window. */
export async function limitAttempts(key: string, max: number, minutes: number): Promise<void> {
  const windowMs = minutes * 60_000;
  const window = Math.floor(Date.now() / windowMs);
  const count = () =>
    RateLimit.findOneAndUpdate(
      { _id: `${key}:${window}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
      { upsert: true, new: true },
    );
  // Two first attempts at once can both try to insert; the loser just counts again.
  const row = await count().catch((err) => (err?.code === 11000 ? count() : Promise.reject(err)));
  if (row && row.count > max) {
    throw new ApiError(429, "Too many tries. Please wait a few minutes and try again.");
  }
}
