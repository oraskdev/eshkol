import { vi } from "vitest";
// Test files execute in Node outside Next's React Server Components resolver.
vi.mock("server-only", () => ({}));
// Tests always run against the dedicated test database and a temp storage dir.
import os from "node:os";
import path from "node:path";

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || "postgresql://eshkol:eshkol@localhost:5432/eshkol_test";
process.env.STORAGE_DIR = path.join(os.tmpdir(), "eshkol-test-storage");
process.env.SESSION_SECRET = "test-secret-test-secret-test-secret";
delete process.env.OPENAI_API_KEY;
