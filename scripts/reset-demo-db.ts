// Clears the embedded dev database and seeds it again with fresh dates.
// Works whether or not `npm run dev` is running.
import { createInterface } from "node:readline/promises";
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/db";
import { seedDemoData } from "@/lib/seed";

const DEV_URI = "mongodb://127.0.0.1:27817/btphub";

async function main() {
  loadEnvConfig(process.cwd(), true);
  if (process.env.MONGODB_URI || process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI is set. This script only resets the embedded dev database.");
  }

  if (!process.argv.includes("--yes")) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question("This deletes everything in the local dev database. Continue? (y/N) ");
    rl.close();
    if (answer.trim().toLowerCase() !== "y") {
      console.log("Nothing changed.");
      return;
    }
  }

  // A running dev server already has the data folder locked, so use its database.
  try {
    await mongoose.connect(DEV_URI, { serverSelectionTimeoutMS: 1500 });
  } catch {
    await mongoose.disconnect();
    await dbConnect();
  }

  // Clearing documents instead of dropping the database keeps the indexes.
  for (const c of await mongoose.connection.db!.collections()) await c.deleteMany({});
  await seedDemoData();
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
