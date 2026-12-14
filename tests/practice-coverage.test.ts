import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

it("gives every repository lesson a practice question", async () => {
  const { resources } = await import("../src/lib/learning/catalog");
  const { question } = await import("../src/lib/learning/practice");
  const missing = resources
    .map((r) => r.slug)
    .filter((slug) => {
      try {
        const q = question(slug);
        return !q.prompt || !q.correct || q.other.length < 2 || !q.why;
      } catch {
        return true;
      }
    });
  expect(missing).toEqual([]);
});
