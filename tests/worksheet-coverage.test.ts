import { expect, it } from "vitest";
import {
  worksheetEntries,
  matchWorksheet,
  worksheetOptions,
} from "../src/lib/learning/worksheet-filters";
import { coverageCandidate } from "../scripts/editorial/worksheet-coverage";
import { resources } from "../src/lib/learning/catalog";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import facets from "../src/lib/learning/catalogue-facets.json";
const rows = worksheetEntries();
it("retains every released filter and counts each printable once", () => {
  const options = worksheetOptions(rows);
  expect(options.subjects).toEqual(
    expect.arrayContaining(facets.subjects.map((s) => s.label)),
  );
  expect(options.bands).toEqual(expect.arrayContaining(facets.bands));
  expect(options.levels).toEqual(facets.levels);
  expect(new Set(rows.map((r) => r.slug)).size).toBe(rows.length);
  for (const level of ["", ...options.levels]) {
    const english = rows.filter((r) =>
      matchWorksheet(r, { band: "א", subject: "אנגלית", level }),
    );
    expect(english.length).toBeGreaterThanOrEqual(10);
    expect(english.every((r) => r.subjects.includes("אנגלית"))).toBe(true);
    expect(
      rows.filter((r) =>
        matchWorksheet(r, { subject: "חיפוש בינארי", band: "אקדמיה", level }),
      ).length,
    ).toBeGreaterThanOrEqual(10);
  }
  expect(
    rows.filter((r) =>
      matchWorksheet(r, {
        subject: "אלגברה לינארית",
        band: "אקדמיה",
        level: "בסיס",
      }),
    ).length,
  ).toBeGreaterThanOrEqual(10);
  const first = rows.find((r) => r.slug === "en-entrance-box")!;
  expect(matchWorksheet(first, { band: "גן 2–3" })).toBe(false);
  expect(matchWorksheet(first, { subject: "חיפוש בינארי" })).toBe(false);
});
it("resumes editorial cells while respecting an existing lease and review holds", () => {
  const now = new Date();
  // The repository catalogue no longer has a filter below ten sheets, so the scheduler is exercised
  // on the catalogue as it was before the coverage batches (slugs ending -g<number>).
  expect(coverageCandidate(worksheets, resources, new Map(), now)).toBeUndefined();
  const papers = worksheets.filter((w) => !/-g\d+$/.test(w.slug));
  const first = coverageCandidate(papers, resources, new Map(), now)!;
  expect(first.level).toBeTruthy();
  expect(first.source).toMatch(/^\/(learn|games|tools|worksheets)\//);
  for (const state of ["RUNNING", "HOLD", "PUBLISHED"]) {
    expect(
      coverageCandidate(
        papers,
        resources,
        new Map([[first.key, { state, assessedAt: now }]]),
        now,
      )?.key,
    ).not.toBe(first.key);
  }
  expect(
    coverageCandidate(
      papers,
      resources,
      new Map([[first.key, { state: "REVISE", assessedAt: now }]]),
      now,
    )?.key,
  ).toBe(first.key);
});
