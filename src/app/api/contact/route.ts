import { created, route } from "@/lib/api";
import { contactSchema } from "@/lib/schemas";
import { ContactMessage } from "@/models";

export const POST = route(
  { body: contactSchema, limit: { name: "contact", max: 5, minutes: 60 } },
  async ({ body }) => created((await ContactMessage.create(body))._id),
);
