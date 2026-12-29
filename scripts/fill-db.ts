// Adds the sample data to the database in MONGODB_URI. An empty database gets
// everything. One that holds only sample members gets whatever is missing. If
// there is a single real member in it, nothing is touched.
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/db";
import { SEED_EMAILS, seedCrowd, seedDemoData, seedExtras } from "@/lib/seed";
import { User } from "@/models";

async function main() {
  loadEnvConfig(process.cwd(), true);
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local first.");

  await dbConnect();
  const { host, name } = mongoose.connection;
  const emails = await User.distinct("email");
  if (emails.length === 0) {
    await seedDemoData();
    console.log(`Filled ${name} on ${host}:`);
  } else if (emails.every((e) => SEED_EMAILS.has(e))) {
    await seedExtras();
    await seedCrowd();
    console.log(`Added what was missing to ${name} on ${host}:`);
  } else {
    console.log(`${name} on ${host} has real members in it, nothing added:`);
  }
  for (const c of await mongoose.connection.db!.collections()) {
    console.log(`  ${c.collectionName}: ${await c.countDocuments()}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
