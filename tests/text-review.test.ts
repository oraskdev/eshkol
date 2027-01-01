import { expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import guides from "../src/lib/editorial/guide-review.json";
import { reviewedGuide, reviewedGuidesMatching, reviewedSections, type GuideReview } from "../src/lib/editorial/guide-review";
import questions from "../src/lib/learning/editorial-question-review.json";
import sheets from "../src/lib/learning/editorial-sheet-review.json";
import snapshot from "../src/lib/learning/editorial-lesson-snapshot.json";
import index from "../src/lib/learning/worksheet-index.json";
import answers from "../src/lib/learning/worksheet-answers.json";
import paths from "../src/lib/learning/text-review-paths.json";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { reviewedAnswers, reviewedQuestion, withReviewedSheet, withReviewedText } from "../src/lib/learning/editorial-text-review";
import type { Resource } from "../src/lib/learning/catalog";
import type { Worksheet } from "../src/lib/learning/editorial-supplement";

type Item = { prompt: string; answer: string; why: string };
type Change = { i: number; was: string; heading?: string; text?: string };
const reviewedSheets = Object.entries(sheets as Record<string, { title?: string; intro?: string; method?: string; items: Item[] }>);
const changes = Object.entries(guides as Record<string, GuideReview>).map(([slug, g]): [string, Change[]] => [slug, g.sections ?? []]);
const titles = Object.entries(guides as Record<string, GuideReview>).filter(([, g]) => g.title);

// One word written with letters of two alphabets, invisible direction characters, or leftovers of markup.
const broken = /[א-ת][ء-يa-zA-Zа-яА-Я]|[ء-ي][א-תa-zA-Z]|[a-zA-Z][א-תء-ي]|[\u2066-\u2069\u200e\u200f\u202a-\u202e\ufffd]|\*\*|`|undefined|NaN/;
const texts = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];

it("covers every lesson and worksheet published from the editorial database", () => {
  expect(snapshot).toHaveLength(290);
  expect(Object.keys(questions).sort()).toEqual(snapshot.map((l) => l.slug).sort());
  expect(reviewedSheets).toHaveLength(502);
  const repo = new Set(index.map((w) => w.slug));
  for (const [slug] of reviewedSheets) expect(repo.has(slug), slug).toBe(false);
});

it("has a complete, answerable question set for each reviewed lesson and worksheet", () => {
  for (const [slug, question] of Object.entries(questions as Record<string, string[]>)) {
    expect(question, slug).toHaveLength(5);
    expect(new Set(question.slice(1, 4)).size, slug).toBe(3);
    expect(question.every((s) => s.trim()), slug).toBe(true);
  }
  const first = new Set<string>();
  for (const [slug, { items }] of reviewedSheets) {
    expect(items, slug).toHaveLength(3);
    for (const item of items) expect(item.prompt.trim() && item.answer.trim() && item.why.trim(), slug).toBeTruthy();
    expect(first.has(items[0].prompt), slug).toBe(false);
    first.add(items[0].prompt);
  }
});

it("contains no broken words, direction characters or markup", () => {
  const changed = new Set<string>(paths.paths);
  const repoSheets = index.filter((w) => changed.has("/worksheets/" + w.slug));
  const all: [string, unknown][] = [
    ...snapshot.map((l): [string, unknown] => [l.slug, [l.title, l.intro, l.example, l.method, l.pitfall]]),
    ...Object.entries(questions),
    ...reviewedSheets,
    ...Object.entries(guides as Record<string, GuideReview>).map(([slug, g]): [string, unknown] => [slug, [g.title, g.intro, g.sections?.flatMap((c) => [c.heading, c.text])]]),
    ...repoSheets.map((w): [string, unknown] => [w.slug, [w.title, w.intro, w.method, answers[w.slug as keyof typeof answers]]]),
  ];
  const found = all.flatMap(([slug, value]) => texts(value).filter((t) => broken.test(t)).map((t) => slug + ": " + broken.exec(t)![0]));
  expect(found).toEqual([]);
});

it("no longer asks students to read a bare tuple as an input", () => {
  const cryptic = Object.entries(answers as Record<string, Item[]>).filter(([, items]) => items.some((i) => /עבור הקלט|שלב ההכרעה/.test(i.prompt)));
  expect(cryptic.map(([slug]) => slug)).toEqual([]);
  expect(resources.filter((r) => /כאשר x הוא .* נחשב/.test(r.example)).map((r) => r.slug)).toEqual([]);
});

it("applies the reviewed text and leaves later publications as stored", () => {
  const stored = { ...snapshot[0], title: "ישן", example: "ישן", band: "גן 2–3" } as unknown as Resource;
  expect(withReviewedText(stored)).toMatchObject({ title: snapshot[0].title, example: snapshot[0].example, band: "גן 2–3" });
  const later = { ...stored, slug: "published-later" };
  expect(withReviewedText(later)).toBe(later);

  const [slug, review] = reviewedSheets[0];
  const sheet = { slug, title: "ישן", intro: "ישן", method: "ישן", preview: "ישן", band: "א׳", level: "בסיס", topic: "x" } as Worksheet;
  expect(withReviewedSheet(sheet)).toMatchObject({ preview: review.items[0].prompt, title: review.title ?? "ישן", band: "א׳" });
  expect(reviewedAnswers(slug, [])).toEqual(review.items);
  expect(withReviewedSheet({ ...sheet, slug: "published-later" }).title).toBe("ישן");
  expect(reviewedAnswers("published-later", [])).toEqual([]);
  expect(reviewedQuestion("published-later", ["q"])).toEqual(["q"]);
});

it("replaces or removes guide sections only where the original heading still matches", () => {
  for (const [slug, list] of changes) {
    expect(new Set(list.map((c) => c.i)).size, slug).toBe(list.length);
    const size = Math.max(0, ...list.map((c) => c.i + 1));
    const original = Array.from({ length: size }, (_, i) => ({ heading: list.find((c) => c.i === i)?.was ?? "פרק " + i, text: "ישן" }));
    const result = reviewedSections(slug, original);
    expect(result, slug).toHaveLength(size - list.filter((c) => !c.text && !c.heading).length);
    for (const change of list) if (change.text || change.heading) expect(result, slug).toContainEqual({ heading: change.heading ?? change.was, text: change.text ?? "ישן" });
    const edited = original.map((s) => ({ ...s, heading: s.heading + " (עודכן)" }));
    expect(reviewedSections(slug, edited), slug).toEqual(edited);
  }
  expect(reviewedSections("published-later", [{ heading: "א", text: "ב" }])).toEqual([{ heading: "א", text: "ב" }]);
});

it("shows reviewed guide titles and finds a guide by its new title", () => {
  expect(titles.length).toBeGreaterThan(20);
  expect(new Set(titles.map(([, g]) => g.title)).size).toBe(titles.length);
  const [slug, guide] = titles[0];
  expect(reviewedGuide({ slug, title: "ישן", intro: "ישן" })).toEqual({ slug, title: guide.title, intro: guide.intro ?? "ישן" });
  expect(reviewedGuide({ slug, title: "ישן" })).toEqual({ slug, title: guide.title });
  expect(reviewedGuidesMatching(guide.title!)).toContain(slug);
  const news = { slug: "news-story", title: "ידיעה", intro: "פתיח" };
  expect(reviewedGuide(news)).toBe(news);
});

it("records the revision date of every changed page", () => {
  expect(paths.paths.length).toBeGreaterThan(1000);
  for (const path of paths.paths) expect(Date.parse(measurementRevisions[path]!), path).toBeGreaterThanOrEqual(Date.parse(paths.date));
});
