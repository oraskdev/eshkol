import { execSync } from "node:child_process";

/**
 * Rebuilds the TEST database from the migrations once per run.
 * Refuses to touch anything whose name does not contain "test".
 */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL || "postgresql://eshkol:eshkol@localhost:5432/eshkol_test";
  if (!/test/i.test(new URL(url).pathname)) throw new Error("TEST_DATABASE_URL must point at a database with 'test' in its name");
  const env = { ...process.env, DATABASE_URL: url };
  execSync("npx prisma db execute --stdin --url " + JSON.stringify(url), { env, input: "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;", stdio: ["pipe", "pipe", "pipe"] });
  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
}
