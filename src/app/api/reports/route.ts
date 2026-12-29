import { created, memberRoute } from "@/lib/api";
import { reportSchema } from "@/lib/schemas";
import { Report } from "@/models";

export const POST = memberRoute(
  ["customer", "provider"],
  { body: reportSchema, limit: { name: "report", max: 10, minutes: 60 } },
  async ({ session, body }) => created((await Report.create({ ...body, reporter: session.userId }))._id),
);
