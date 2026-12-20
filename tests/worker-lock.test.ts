import { expect, it } from "vitest";
// @ts-expect-error plain ESM module without type declarations
import { acquireAdvisoryLock } from "../scripts/worker-lock.mjs";

const url = process.env.DATABASE_URL!;
const key = 99_000_017;

it("lets only one instance run the background workers and hands over when it stops", async () => {
  const first = await acquireAdvisoryLock(url, { key, pollMs: 50 });
  expect(first).not.toBeNull();
  const logs: string[] = [];
  let stopped = false;
  const second = acquireAdvisoryLock(url, { key, pollMs: 50, log: (m: string) => logs.push(m), stopping: () => stopped });
  await new Promise((r) => setTimeout(r, 300));
  expect(logs).toEqual(["Worker lock held by another instance; waiting"]);
  // The old instance exits: its connection closes and the lock is free.
  await first.end();
  const taken = await second;
  expect(taken).not.toBeNull();
  expect(logs.at(-1)).toBe("Worker lock acquired after the previous instance stopped");
  // A third waiter gives up when its own instance is stopping.
  stopped = true;
  expect(await acquireAdvisoryLock(url, { key, pollMs: 50, stopping: () => true })).toBeNull();
  await taken.end();
});
