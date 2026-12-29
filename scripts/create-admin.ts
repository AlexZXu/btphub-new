// Creates an admin account in the database in MONGODB_URI.
import { createInterface } from "node:readline/promises";
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { passwordErrors } from "@/lib/validation";
import { User } from "@/models";

async function main() {
  loadEnvConfig(process.cwd(), true);
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local first.");

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const email = (await rl.question("Email: ")).trim().toLowerCase();
  const firstName = (await rl.question("First name: ")).trim();
  const lastName = (await rl.question("Last name: ")).trim();
  const password = await rl.question("Password (shown as you type): ");
  rl.close();

  if (!email.includes("@") || !firstName || !lastName) throw new Error("Email and both names are needed.");
  const problems = passwordErrors(password);
  if (problems.length) throw new Error(problems.join(" "));

  await dbConnect();
  if (await User.exists({ email })) throw new Error("There is already an account with that email.");
  await User.create({
    email,
    firstName,
    lastName,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin",
    emailConfirmed: true,
  });
  console.log(`${email} can now log in as an admin.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
