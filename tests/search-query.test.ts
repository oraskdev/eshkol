import { expect, it } from "vitest";
import { searchQuery } from "../src/lib/search-query";

it("reads the first value of a repeated ?q= parameter instead of crashing the magazine archive", () => {
  expect(searchQuery(["a", "b"])).toBe("a");
  expect(searchQuery("  חיות  ")).toBe("חיות");
  expect(searchQuery(undefined)).toBe("");
  expect(searchQuery([])).toBe("");
  expect(searchQuery("x".repeat(150))).toHaveLength(100);
});
