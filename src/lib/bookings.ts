import type { Types } from "mongoose";
import { ApiError } from "@/lib/api-error";
import type { SessionUser } from "@/lib/auth";
import type { Party } from "@/lib/booking-rules";
import { Booking, Customer, Provider } from "@/models";

/** One of the caller's own bookings, which side they're on, and who is on the other. */
export async function findOwnBooking(session: SessionUser, id: string) {
  const booking = await Booking.findById(id);
  const who: Party | null =
    booking && session.customerId === String(booking.customer)
      ? "customer"
      : booking && session.providerId === String(booking.provider)
        ? "provider"
        : null;
  // Somebody else's booking looks the same as one that doesn't exist.
  if (!booking || !who) throw new ApiError(404, "Booking not found.");

  const other =
    who === "customer"
      ? await Provider.findById(booking.provider).select("user")
      : await Customer.findById(booking.customer).select("user");
  if (!other) throw new ApiError(404, "Booking not found.");
  return { booking, who, otherUser: other.user as Types.ObjectId };
}
