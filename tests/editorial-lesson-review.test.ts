import { describe, expect, it } from "vitest";
import review from "../src/lib/learning/editorial-lesson-corrections.json";
import snapshot from "../src/lib/learning/editorial-lesson-snapshot.json";
import { allResources, bands, editorialSnapshotLessons, findResource, resources } from "../src/lib/learning/catalog";
import { correctedLessonCount, reviewedLesson, reviewedLessonSheet } from "../src/lib/learning/editorial-lesson-review";

type Correction = { band?: string; subject?: string; was: { band: string; subject: string }; reason: string };
const corrections = review as Record<string, Correction>;
const stored = new Map(snapshot.map((l) => [l.slug, l]));

describe("reviewed age and subject labels of database lessons", () => {
  it("corrects only lessons that exist, to a real band, with a stated reason", () => {
    expect(correctedLessonCount).toBe(Object.keys(corrections).length);
    expect(correctedLessonCount).toBeGreaterThan(30);
    for (const [slug, fix] of Object.entries(corrections)) {
      const lesson = stored.get(slug);
      expect(lesson, slug).toBeTruthy();
      expect(fix.was, slug).toEqual({ band: lesson!.band, subject: lesson!.subject });
      expect(fix.band || fix.subject, slug).toBeTruthy();
      if (fix.band) {
        expect(bands as readonly string[], slug).toContain(fix.band);
        expect(fix.band, slug).not.toBe(lesson!.band);
      }
      if (fix.subject) expect(fix.subject, slug).not.toBe(lesson!.subject);
      expect(fix.reason.length, slug).toBeGreaterThan(40);
    }
  });

  it("applies a correction to the lesson and leaves other lessons untouched", () => {
    const research = stored.get("understanding-research-questions")!;
    expect(research.band).toBe("גן 2–3");
    expect(reviewedLesson(research)).toMatchObject({ band: "אקדמיה", subject: "קריאה אקדמית ושיטות מחקר", title: research.title });
    const fine = snapshot.find((l) => !(l.slug in corrections))!;
    expect(reviewedLesson(fine)).toBe(fine);
  });

  it("moves a worksheet with its lesson but respects a sheet's own band and subject", () => {
    const before = { slug: "x", band: "גן 2–3", subject: "כסף" };
    const after = { slug: "x", band: "ד׳–ו׳", subject: "חינוך פיננסי" };
    expect(reviewedLessonSheet({ band: "גן 2–3" }, before, after)).toEqual({ band: "ד׳–ו׳" });
    expect(reviewedLessonSheet({ band: "גן 2–3", subjects: ["כסף", "חשבון"] }, before, after)).toEqual({ band: "ד׳–ו׳", subjects: ["חינוך פיננסי", "חשבון"] });
    const own = { band: "א׳–ג׳", subjects: ["חשבון"] };
    expect(reviewedLessonSheet(own, before, after)).toBe(own);
    expect(reviewedLessonSheet(own, before, before)).toBe(own);
  });

  it("resolves a database lesson from the snapshot without adding it to the catalogue", () => {
    expect(editorialSnapshotLessons).toHaveLength(snapshot.length);
    const repo = new Set(resources.map((r) => r.slug));
    for (const lesson of editorialSnapshotLessons) expect(repo.has(lesson.slug), lesson.slug).toBe(false);
    expect(findResource("understanding-research-questions")).toMatchObject({ band: "אקדמיה" });
    expect(allResources().some((r) => r.slug === "understanding-research-questions")).toBe(false);
    for (const lesson of snapshot) {
      expect(lesson.title.length, lesson.slug).toBeGreaterThan(3);
      expect(lesson.intro.length, lesson.slug).toBeGreaterThan(20);
      expect(lesson.method.length + lesson.example.length, lesson.slug).toBeGreaterThan(40);
    }
  });
});
