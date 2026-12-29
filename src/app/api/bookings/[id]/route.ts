import { ApiError, memberRoute } from "@/lib/api";
import { applyAction } from "@/lib/booking-rules";
import { findOwnBooking } from "@/lib/bookings";
import { describeBooking } from "@/lib/format";
import { notify } from "@/lib/notify";
import { bookingActionSchema } from "@/lib/schemas";
import { localNow } from "@/lib/time";
import { Booking } from "@/models";

const VERB = { accepted: "accepted", denied: "can't do", cancelled: "cancelled" } as Record<string, string>;

export const PATCH = memberRoute(
  ["customer", "provider"],
  { body: bookingActionSchema },
  async ({ session, params, body: { action } }) => {
    const { booking, who, otherUser } = await findOwnBooking(session, params.id);
    const result = applyAction(booking, action, who, localNow());
    if ("error" in result) throw new ApiError(result.code, result.error);

    if (action === "accept") {
      const clash = await Booking.exists({
        _id: { $ne: booking._id },
        provider: booking.provider,
        date: booking.date,
        status: "accepted",
        startTime: { $lt: booking.endTime },
        endTime: { $gt: booking.startTime },
      });
      if (clash) throw new ApiError(409, "You already have a confirmed booking at that time.");
    }

    // Matching on the old status keeps two people from answering at once.
    const updated = await Booking.updateOne(
      { _id: booking._id, status: booking.status },
      { $set: { status: result.status }, $push: { history: { status: result.status, by: who, at: new Date() } } },
    );
    if (!updated.modifiedCount) throw new ApiError(409, "This booking just changed. Refresh to see the latest.");

    const tab = { accepted: "upcoming", denied: "declined", cancelled: "cancelled" }[result.status as string];
    await notify(otherUser, {
      type: "booking",
      subject: result.status === "accepted" ? "Your booking is confirmed" : "A change to your booking",
      text: `${session.firstName} ${VERB[result.status]} the booking ${describeBooking(booking)}.`,
      href: `/home/${who === "provider" ? "customer" : "provider"}/bookings?tab=${tab}`,
    });
    return { ok: true, status: result.status };
  },
);
