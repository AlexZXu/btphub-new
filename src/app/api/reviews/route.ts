import { ApiError, created, memberRoute } from "@/lib/api";
import { hasEnded } from "@/lib/booking-rules";
import { findOwnBooking } from "@/lib/bookings";
import { notify } from "@/lib/notify";
import { reviewSchema } from "@/lib/schemas";
import { localNow } from "@/lib/time";
import { Review } from "@/models";

/** A family reviews a sit once it's over. One review per booking. */
export const POST = memberRoute(["customer"], { body: reviewSchema }, async ({ session, body }) => {
  const { booking, otherUser } = await findOwnBooking(session, body.bookingId);
  if (booking.status !== "accepted" || !hasEnded(booking, localNow())) {
    throw new ApiError(409, "You can leave a review once the booking is over.");
  }
  const review = await Review.create({
    booking: booking._id,
    customer: booking.customer,
    provider: booking.provider,
    rating: body.rating,
    text: body.text,
  }).catch((err) => {
    if (err?.code === 11000) throw new ApiError(409, "You already reviewed this booking.");
    throw err;
  });
  await notify(otherUser, {
    type: "review",
    text: `${session.firstName} left you a ${body.rating}-star review.`,
    href: "/home/provider/profile",
  });
  return created(review._id);
});
