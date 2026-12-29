// Fills the database in MONGODB_URI with the sample data. Only ever adds to an
// empty database, so it can't overwrite real members.
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/db";
import { User } from "@/models";

async function main() {
  loadEnvConfig(process.cwd(), true);
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local first.");

  // Connecting seeds the database when it has no users.
  const startedAt = new Date();
  await dbConnect();
  const { host, name } = mongoose.connection;
  const firstUser = await User.findOne().sort({ _id: 1 });
  const wasEmpty = firstUser !== null && firstUser._id.getTimestamp().getTime() >= startedAt.getTime() - 1000;
  console.log(wasEmpty ? `Filled ${name} on ${host}:` : `${name} on ${host} already has data, nothing added:`);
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
