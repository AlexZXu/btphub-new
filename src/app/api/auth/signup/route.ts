import bcrypt from "bcryptjs";
import { ApiError, route } from "@/lib/api";
import { setAuthCookies } from "@/lib/auth";
import { announceNewMember, sendConfirmation } from "@/lib/approvals";
import { buildSession } from "@/lib/members";
import { signupSchema } from "@/lib/schemas";
import { today } from "@/lib/time";
import { Customer, Neighborhood, Provider, User } from "@/models";
import { NextResponse } from "next/server";

export const POST = route(
  { body: signupSchema, limit: { name: "signup", max: 10, minutes: 60 } },
  async ({ body }) => {
    const { role, email, firstName, lastName, password, birthday, streetAddress, city, zip, neighborhoodId } = body;

    const neighborhood = await Neighborhood.findById(neighborhoodId);
    if (!neighborhood) throw new ApiError(404, "Neighborhood not found.");
    if (await User.exists({ email })) throw new ApiError(409, "An account with this email already exists.");

    const user = await User.create({
      email,
      passwordHash: await bcrypt.hash(password, 10),
      firstName,
      lastName,
      role,
    }).catch((err) => {
      if (err?.code === 11000) throw new ApiError(409, "An account with this email already exists.");
      throw err;
    });

    try {
      const base = { user: user._id, neighborhood: neighborhood._id, streetAddress, city, zip };
      if (role === "provider") await Provider.create({ ...base, birthday, startDate: today() });
      else await Customer.create(base);
    } catch (err) {
      // Don't leave a login behind that has no family or sitter attached.
      await User.deleteOne({ _id: user._id });
      throw err;
    }

    await setAuthCookies(await buildSession(user), 0);
    await Promise.all([sendConfirmation(user), announceNewMember(user, neighborhood)]);
    return NextResponse.json({ role }, { status: 201 });
  },
);
