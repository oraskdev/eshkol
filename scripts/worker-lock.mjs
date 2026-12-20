// A Postgres session advisory lock that lets only one instance run the background workers.
// The lock is held by one dedicated connection and released when that connection closes
// (clean shutdown or a killed process), so the next instance can take over.
import pg from "pg";

export const WORKER_LOCK = 7_302_431_118;

/**
 * Polls until the lock is taken or `stopping()` turns true. Resolves to the client holding the
 * lock, or null when stopped first. `onLost` runs if the holding connection fails later.
 */
export async function acquireAdvisoryLock(url, { key = WORKER_LOCK, pollMs = 15000, stopping = () => false, onLost = () => {}, log = () => {} } = {}) {
  let waited = false;
  while (!stopping()) {
    const client = new pg.Client({ connectionString: url });
    let held = false;
    client.on("error", () => {
      if (held) onLost();
    });
    try {
      await client.connect();
      const { rows } = await client.query("SELECT pg_try_advisory_lock($1) AS ok", [key]);
      if (rows[0]?.ok) {
        held = true;
        log("Worker lock acquired" + (waited ? " after the previous instance stopped" : ""));
        return client;
      }
      await client.end();
    } catch {
      await client.end().catch(() => {});
    }
    if (!waited) log("Worker lock held by another instance; waiting");
    waited = true;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  return null;
}
