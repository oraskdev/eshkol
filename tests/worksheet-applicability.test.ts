import { describe, expect, it } from "vitest";
import { worksheetEntries, worksheetSubjectsForBand, worksheetSourcesForBand, matchWorksheet, subjectAppropriateForBand } from "../src/lib/learning/worksheet-filters";
import type { Resource } from "../src/lib/learning/catalog";
import type { Worksheet } from "../src/lib/learning/editorial-supplement";
import { coverageCandidate } from "../scripts/editorial/worksheet-coverage";

const lessons: Resource[] = [
  { slug: "rhythm-fixture", title: "קצב", intro: "הקשבה", example: "מחיאת כף", band: "גן 2–3", subject: "מוזיקה וקצב", centers: [] },
  { slug: "algebra-fixture", title: "מטריצות", intro: "צירוף שורות", example: "מטריצה", band: "אקדמיה", subject: "אלגברה לינארית", centers: [] },
];
const papers: Worksheet[] = [
  { slug: "rhythm-paper", title: "מחיאות", intro: "הקשיבו", method: "מחאו כף", preview: "איזה צליל שמעתם?", topic: "rhythm-fixture", band: "גן 2–3", level: "בסיס" },
  { slug: "algebra-paper", title: "צירוף", intro: "שורות", method: "חשבו", preview: "חשבו את הצירוף", topic: "algebra-fixture", band: "אקדמיה", level: "בסיס" },
];
describe("age-aware worksheet coverage", () => {
  const rows = worksheetEntries(papers, lessons);
  it("does not offer academic algebra to toddlers", () => {
    expect(subjectAppropriateForBand("אלגברה לינארית", "גן 2–3")).toBe(false);
    expect(worksheetSubjectsForBand(rows, "גן 2–3", lessons)).toContain("מוזיקה וקצב");
    expect(worksheetSubjectsForBand(rows, "גן 2–3", lessons)).not.toContain("אלגברה לינארית");
    expect(worksheetSubjectsForBand(rows, "אקדמיה", lessons)).toContain("אלגברה לינארית");
  });
  it("retains real age-matched sources and does not relabel older material", () => {
    expect(worksheetSourcesForBand(rows, lessons, "גן 2–3").get("מוזיקה וקצב")?.slug).toBe("rhythm-fixture");
    expect(worksheetSourcesForBand(rows, lessons, "גן 2–3").has("אלגברה לינארית")).toBe(false);
    expect(worksheetSourcesForBand(rows, lessons, "אקדמיה").get("אלגברה לינארית")?.slug).toBe("algebra-fixture");
  });
  it("keeps real public worksheet examples and rejects invalid explicit combinations", () => {
    expect(rows[0].sample).toBe(papers[0].preview);
    expect(matchWorksheet(rows[0], {band: "גן 2–3", subject: "מוזיקה וקצב"})).toBe(true);
    expect(matchWorksheet(rows[1], {band: "גן 2–3", subject: "אלגברה לינארית"})).toBe(false);
  });
  it("chooses a genuine source from the selected educational cohort", () => {
    const candidate = coverageCandidate(papers, lessons, new Map(), new Date("2026-12-04T12:00:00Z"));
    expect(candidate).toBeDefined();
    const actual = lessons.find((r) => r.slug === candidate?.lesson.slug);
    expect(actual?.band).toBe(candidate?.lesson.band);
  });
});
