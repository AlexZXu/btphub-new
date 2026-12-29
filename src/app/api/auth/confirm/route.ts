import { NextRequest } from "next/server";
import { readConfirmToken } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import { User } from "@/models";

/** The link in the confirmation email. */
export async function GET(req: NextRequest) {
  const token = await readConfirmToken(req.nextUrl.searchParams.get("token") ?? "");
  let ok = false;
  if (token) {
    await dbConnect();
    const res = await User.updateOne({ _id: token.userId }, { $set: { emailConfirmed: true } });
    ok = res.matchedCount === 1;
  }
  return new Response(null, { status: 307, headers: { Location: ok ? "/confirm-email" : "/confirm-email?expired=1" } });
}
