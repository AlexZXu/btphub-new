import { created, memberRoute } from "@/lib/api";
import { findOwnBooking } from "@/lib/bookings";
import { notify } from "@/lib/notify";
import { messageSchema } from "@/lib/schemas";
import { Message } from "@/models";

export const GET = memberRoute(["customer", "provider"], {}, async ({ session, params }) => {
  const { booking } = await findOwnBooking(session, params.id);
  await Message.updateMany(
    { booking: booking._id, sender: { $ne: session.userId }, readAt: null },
    { $set: { readAt: new Date() } },
  );
  const messages = await Message.find({ booking: booking._id }).sort({ _id: 1 }).lean();
  return {
    messages: messages.map((m) => ({
      id: String(m._id),
      mine: String(m.sender) === session.userId,
      text: m.text,
      sentAt: m.createdAt,
      read: Boolean(m.readAt),
    })),
  };
});

export const POST = memberRoute(
  ["customer", "provider"],
  { body: messageSchema, limit: { name: "message", max: 60, minutes: 10 } },
  async ({ session, params, body }) => {
    const { booking, who, otherUser } = await findOwnBooking(session, params.id);
    const message = await Message.create({ booking: booking._id, sender: session.userId, text: body.text });
    await notify(otherUser, {
      type: "message",
      text: `${session.firstName} sent you a message about a booking.`,
      href: `/home/${who === "provider" ? "customer" : "provider"}/bookings`,
    });
    return created(message._id);
  },
);
