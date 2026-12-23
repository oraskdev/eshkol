import { expect, it } from "vitest";
import index from "../src/lib/learning/worksheet-index.json";
import { methodBlocks } from "../src/lib/learning/method-blocks";

it("shows only program lines as code", () => {
  expect(methodBlocks("קראו את הקוד.\n\nכתבו מה יוחזר.\nfrom collections import Counter\nCounter(x)")).toEqual([
    { kind: "text", text: "קראו את הקוד.", ltr: false },
    { kind: "text", text: "כתבו מה יוחזר.", ltr: false },
    { kind: "code", text: "from collections import Counter\nCounter(x)", ltr: true },
  ]);
  expect(methodBlocks("קראו.\nI lost a bag. It is green.")[1]).toEqual({ kind: "text", text: "I lost a bag. It is green.", ltr: true });
});

it("never puts Hebrew, Arabic or Russian text of a published worksheet in a code box, and loses nothing", () => {
  const squash = (s: string) => s.replace(/\s+/g, "");
  for (const w of index) {
    const blocks = methodBlocks(w.method);
    expect(squash(blocks.map((b) => b.text).join("")), w.slug).toBe(squash(w.method));
    for (const b of blocks) if (b.kind === "code") expect(b.text, w.slug).not.toMatch(/[א-תء-يа-я]/);
  }
});
