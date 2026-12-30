import { ApiError, created, memberRoute } from "@/lib/api";
import { hasStarted } from "@/lib/booking-rules";
import { approvedCustomer } from "@/lib/members";
import { notify } from "@/lib/notify";
import { describeBooking } from "@/lib/format";
import { coversWindow, expandProviderSchedule } from "@/lib/schedule";
import { bookingSchema } from "@/lib/schemas";
import { localNow } from "@/lib/time";
import { Booking, Provider } from "@/models";

/** A family asks a sitter for a time. */
export const POST = memberRoute(["customer"], { body: bookingSchema }, async ({ session, body }) => {
  const { providerId, date, startTime, endTime, serviceCategory, note } = body;
  if (hasStarted(body, localNow())) throw new ApiError(400, "That time has already passed.");

  const customer = await approvedCustomer(session);
  // Same answer for a sitter who is missing, not approved, or somewhere else:
  // none of those are this family's to know.
  const provider = await Provider.findOne({ _id: providerId, status: "active", neighborhood: customer.neighborhood });
  if (!provider) throw new ApiError(404, "We couldn't find that sitter in your neighborhood.");

  const rate = provider.rates.find((r) => r.serviceType === serviceCategory)?.rate;
  if (rate === undefined) throw new ApiError(400, `This sitter hasn't set a rate for ${serviceCategory}.`);

  const slots = await expandProviderSchedule(String(provider._id), date, date);
  if (!coversWindow(slots, date, startTime, endTime)) {
    throw new ApiError(409, "The sitter isn't available for that whole time.");
  }
  const overlapping = {
    provider: provider._id,
    date,
    status: { $in: ["pending", "accepted"] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };
  const TAKEN = "The sitter already has a booking or request at that time.";
  if (await Booking.exists(overlapping)) throw new ApiError(409, TAKEN);

  const booking = await Booking.create({
    customer: customer._id,
    provider: provider._id,
    neighborhood: customer.neighborhood,
    date,
    startTime,
    endTime,
    serviceCategory,
    note,
    rate,
    history: [{ status: "pending", by: "customer", at: new Date() }],
  });
  // Two families can pass the check above at the same moment. Look again now that
  // this request is saved, and back out if someone else has the time.
  if (await Booking.exists({ ...overlapping, _id: { $ne: booking._id } })) {
    await booking.deleteOne();
    throw new ApiError(409, TAKEN);
  }

  await notify(provider.user, {
    type: "booking",
    subject: "New babysitting request",
    text: `${session.firstName} asked if you can sit ${describeBooking(body)}.`,
    href: "/home/provider/bookings?tab=requests",
  });
  return created(booking._id);
});
