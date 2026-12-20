import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { allResources } from "../src/lib/learning/catalog";
import { bankDigest, bankFamilies, bankLessons, checkResponse, familyItems, lessonBank } from "../src/lib/learning/practice-bank";
import { acceptedBankDigests } from "../src/lib/learning/practice-bank/accepted";
import report from "../content/completion/practice-bank-answers.json";

describe("generated practice bank", () => {
  it("attaches every family to lessons that exist in the catalogue", () => {
    const published = new Set(allResources().map((r) => r.slug));
    const missing = bankLessons().filter((slug) => !published.has(slug));
    expect(missing).toEqual([]);
  });

  it("produces each family's full count, with unique prompts and no broken text", () => {
    const prompts = new Set<string>();
    for (const family of bankFamilies) {
      const items = familyItems(family.id);
      expect(items.length, family.id).toBe(family.count);
      for (const item of items) {
        expect(prompts.has(item.prompt), item.prompt).toBe(false);
        prompts.add(item.prompt);
        for (const text of [item.prompt, item.answer, item.why]) expect(text).not.toMatch(/undefined|NaN|Infinity|\[object/);
      }
    }
    expect(prompts.size).toBeGreaterThanOrEqual(46000);
  });

  it("is deterministic: regenerating gives exactly the exercises the independent checker verified", () => {
    // If a generator changes, rerun scripts/practice-bank/export.ts and verify.py to refresh the digests.
    for (const family of bankFamilies) {
      const accepted = acceptedBankDigests(family.id);
      const items = familyItems(family.id);
      expect(accepted.size, family.id).toBe(items.length);
      for (const item of items) expect(accepted.has(bankDigest(item)), `${family.id} #${item.index}`).toBe(true);
    }
    expect(report.verified).toBe(report.exercises);
  });

  it("uses the same digest serialisation as the Python checker", () => {
    const item = familyItems("add-across-ten")[0];
    const full = createHash("sha256").update(JSON.stringify([item.prompt, item.answer, item.why])).digest("hex");
    expect(bankDigest(item)).toBe(full.slice(0, 16));
  });

  it("accepts equivalent learner responses and rejects wrong ones", () => {
    const one = (family: string) => familyItems(family)[0];
    const fr = one("add-unlike-fractions");
    expect(checkResponse(fr, fr.value)).toBe(true);
    const [n, d] = fr.value.split("/").map(Number);
    if (d) expect(checkResponse(fr, `${n * 2}/${d * 2}`)).toBe(true);
    const rem = one("division-with-remainder");
    const [q, r] = rem.value.match(/\d+/g)!;
    expect(checkResponse(rem, `${q} שארית ${r}`)).toBe(true);
    expect(checkResponse(rem, `${q} ${r}`)).toBe(true);
    expect(checkResponse(rem, `${Number(q) + 1} ${r}`)).toBe(false);
    const add = one("add-across-ten");
    expect(checkResponse(add, add.value + " ")).toBe(true);
    expect(checkResponse(add, String(Number(add.value) + 1))).toBe(false);
    const factors = one("prime-factorization");
    expect(checkResponse(factors, factors.value.split("×").reverse().join(" × "))).toBe(true);
    const time = one("elapsed-minutes");
    expect(checkResponse(time, time.value)).toBe(true);
    const mid = one("midpoint-endpoint");
    expect(checkResponse(mid, mid.value.replace(",", ", "))).toBe(true);
    expect(checkResponse(add, "")).toBe(false);
  });

  it("preserves the whole part in mixed numbers in Hebrew and numeric notation", () => {
    const mixed = familyItems("mixed-to-improper").filter(item => item.params._dir === "to-mixed");
    expect(mixed.length).toBeGreaterThan(0);
    for (const item of mixed) {
      const numerator = Number(item.params.top), d = Number(item.params.d);
      const w = Math.floor(numerator / d), n = numerator % d;
      expect(checkResponse(item, `${w} ו־${n}/${d}`)).toBe(true);
      expect(checkResponse(item, `${w} ${n} / ${d}`)).toBe(true);
      expect(checkResponse(item, `${numerator}/${d}`)).toBe(true);
      expect(checkResponse(item, `${w}${n}/${d}`)).toBe(Number(`${w}${n}`) === numerator);
      expect(checkResponse(item, `${w} ${n}/0`)).toBe(false);
    }
    const whole = familyItems("add-across-ten")[0];
    expect(checkResponse(whole, whole.value.split("").join(" "))).toBe(false);
  });

  it("returns the combined bank for a lesson in a stable order", () => {
    const a = lessonBank("make-ten-bridge-addition"), b = lessonBank("make-ten-bridge-addition");
    expect(a.items.length).toBeGreaterThan(0);
    expect(a.items.map((i) => i.prompt)).toEqual(b.items.map((i) => i.prompt));
    expect(lessonBank("no-such-lesson").items).toEqual([]);
  });
});

it("keeps every lesson revision at least as recent as the practice bank release", async () => {
  const { measurementRevisions } = await import("../src/lib/learning/measurement-revisions");
  for (const slug of bankLessons()) {
    const date = measurementRevisions["/learn/" + slug];
    expect(date && date >= "2026-12-17", slug).toBe(true);
  }
});

it("preserves earlier question URLs and covers all four weighted-mean skills", () => {
  const { items } = lessonBank("weighted-mean-grades");
  const original = familyItems("mean-target");
  expect(items.slice(0, original.length)).toEqual(original);
  const added = items.slice(original.length);
  expect(added).toHaveLength(24);
  for (const kind of ["grade","missing","groups","compare"]) {
    expect(added.filter(item => item.params._kind === kind)).toHaveLength(6);
  }
  expect(added.every(item => checkResponse(item,item.value) && !checkResponse(item,"-1"))).toBe(true);
});

it("keeps price indices stable and checks the units of rate changes", () => {
  const { items } = lessonBank("absolute-relative-change");
  const prices = familyItems("percent-change");
  expect(items.slice(0, prices.length)).toEqual(prices);
  const added = items.slice(prices.length);
  expect(added).toHaveLength(24);
  for (const kind of ["points", "decline", "baseline", "cohorts"]) {
    const questions = added.filter(item => item.params._kind === kind);
    expect(questions).toHaveLength(6);
    const points = kind === "points" || kind === "cohorts";
    for (const item of questions) {
      expect(checkResponse(item, item.value)).toBe(true);
      expect(checkResponse(item, item.value + "%")).toBe(!points);
      expect(checkResponse(item, item.value + " נקודות אחוז")).toBe(points);
      expect(checkResponse(item, item.value + " ₪")).toBe(false);
    }
  }
});
