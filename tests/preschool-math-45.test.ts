import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const age = "גן 4–5";
const subject = "חשיבה מתמטית";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const topics = ["five-in-two-groups", "repeat-a-pattern-in-motion", "length-same-start"];

it("meets each level using exact ages and exposes only the applicable parent subject", () => {
  const rows = worksheetEntries().filter(row => row.band === age && row.subjects.includes(subject));
  const union = new Set<string>();
  for (const level of levels) {
    const slugs = new Set(rows.filter(row => row.levels.includes(level)).map(row => row.slug));
    expect(slugs.size).toBeGreaterThanOrEqual(10);
    slugs.forEach(slug => union.add(slug));
  }
  expect(union).toEqual(new Set(rows.map(row => row.slug)));
  const sheets = worksheetEntries().filter(row => topics.includes(row.topic));
  expect(sheets).toHaveLength(10);
  const prompts = new Set<string>();
  for (const row of sheets) {
    expect(row.band).toBe(age);
    expect(row.subjects).toEqual([subject, "מתמטיקה"]);
    expect(row.levels).toEqual(levels);
    expect(findResource(row.topic)).toMatchObject({ band: age, subject });
    expect(findTeachingSource(row.slug)).toMatchObject({
      lesson: row.topic, title: expect.stringContaining("Children in reception"),
      url: "https://www.gov.uk/government/publications/development-matters--2/development-matters",
    });
    const key = answers[row.slug as keyof typeof answers];
    expect(key).toHaveLength(4);
    key.forEach(({prompt, why}, i) => {
      expect(prompt.startsWith(levels[i] + " · ")).toBe(true);
      prompts.add(prompt.split(" · ")[1]);
      expect(why.length).toBeGreaterThan(20);
    });
  }
  expect(prompts.size).toBe(40);
});

it("checks the outcomes of the four successive tasks on each printable", () => {
  const expected = {
    "folding-fingers": ["ארבע אצבעות", "שלוש אצבעות", "ארבע פתוחות ואחת מקופלת", "לא."],
    "blanket-hide": ["ארבע בובות", "ארבע בובות", "שלוש בחוץ ושתיים בפנים", "ארבע"],
    "two-garages": ["ארבע מכוניות", "בשמש יש אחת יותר", "מהשמש לירח", "בירח אין מכוניות"],
    "five-flowerpots": ["שני פרחים", "צהוב", "ארבעה פרחים סגולים", "שני זוגות"],
    "tap-and-wave": ["מחיאה ואז נפנוף", "נפנוף", "שלוש פעמים", "נגיעה באף, נפנוף, נגיעה באף, נפנוף"],
    "two-quiet-one-loud": ["מחיאת כף אחת", "נקישה ואחריה מחיאה", "שתי אצבעות", "לפני המחיאה הראשונה"],
    "shape-train": ["ריבוע", "עיגול", "עיגול, ריבוע, משולש", "החמישי מחליפים בריבוע"],
    "paper-runway": ["השמש", "השמש עדיין ארוכה יותר", "הירח", "תחילת הירח לקו של השמש"],
    "block-path-gaps": ["מסתיימים יחד", "החילזון", "האחרונה בחזרה", "נמנה רק קוביות"],
    "pencil-measure": ["ארבע קוביות", "שתי קוביות", "שתי רצועות", "שניהם יכולים להיות צודקים"],
  };
  for (const [activity, outcomes] of Object.entries(expected)) {
    const key = answers[`math-play-${activity}` as keyof typeof answers];
    outcomes.forEach((outcome, i) => expect(key[i].answer).toContain(outcome));
  }
});
