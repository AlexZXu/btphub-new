// Starts a throwaway database and a dev server of its own, on their own ports.
// Never touches the database in .env.local: variables set here win over that file.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  interface ProvidedContext {
    baseUrl: string;
    mongoUri: string;
    clockFile: string;
    outbox: string;
    jwtSecret: string;
  }
}

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer().on("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => resolve(port));
    });
  });

export default async function setup(project: TestProject) {
  const dir = mkdtempSync(path.join(tmpdir(), "btphub-e2e-"));
  const clockFile = path.join(dir, "clock");
  const outbox = path.join(dir, "outbox.jsonl");
  writeFileSync(clockFile, "0");
  writeFileSync(outbox, "");

  const mongo = await MongoMemoryServer.create();
  const mongoUri = mongo.getUri("btphub-e2e");
  const jwtSecret = "e2e-secret-used-only-by-the-tests-000000";
  const port = await freePort();
  const baseUrl = `http://localhost:${port}`;
  const env = {
    MONGODB_URI: mongoUri,
    JWT_SECRET: jwtSecret,
    APP_URL: baseUrl,
    TEST_CLOCK_FILE: clockFile,
    EMAIL_OUTBOX: outbox,
    RESEND_API_KEY: "",
    EMAIL_FROM: "",
    ALLOW_DEMO_LOGINS: "",
  };

  Object.assign(process.env, env);
  const { dbConnect } = await import("@/lib/db");
  const { seedDemoData } = await import("@/lib/seed");
  const { User } = await import("@/models");
  await dbConnect();
  if (await User.exists({})) throw new Error("Connecting to a database that isn't the embedded one must not seed it.");
  await seedDemoData();
  await mongoose.disconnect();

  // Next points this file at whichever build folder ran last. Put it back afterwards.
  const typesFile = path.resolve("next-env.d.ts");
  const types = readFileSync(typesFile, { encoding: "utf8", flag: "a+" });

  let log = "";
  const server = spawn("node_modules/.bin/next", ["dev", "--turbopack", "-p", String(port)], {
    env: { ...process.env, ...env, NODE_ENV: "development", NEXT_DIST_DIR: ".next-test", NEXT_TELEMETRY_DISABLED: "1" },
    detached: true,
  });
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (d) => (log += d));

  const stop = async () => {
    try {
      process.kill(-server.pid!, "SIGTERM");
    } catch {
      // already gone
    }
    await mongo.stop();
    if (types) writeFileSync(typesFile, types);
    if (process.env.E2E_LOG) writeFileSync(process.env.E2E_LOG, log);
    rmSync(dir, { recursive: true, force: true });
  };

  // Building the common pages now keeps the first tests from paying for it.
  try {
    const deadline = Date.now() + 60_000;
    while (!(await fetch(`${baseUrl}/login`).catch(() => null))?.ok) {
      if (Date.now() > deadline || server.exitCode !== null) throw new Error(`The test server didn't start:\n${log}`);
      await new Promise((r) => setTimeout(r, 300));
    }
  } catch (err) {
    await stop();
    throw err;
  }

  project.provide("baseUrl", baseUrl);
  project.provide("mongoUri", mongoUri);
  project.provide("clockFile", clockFile);
  project.provide("outbox", outbox);
  project.provide("jwtSecret", jwtSecret);
  return stop;
}
