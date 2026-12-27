import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const age = "גן 3–4";
const subject = "שפה וסיפור";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const topics = ["retell-three-moments", "why-in-a-story", "voices-in-a-story"];

it("meets each level using exact ages and preserves the story subject", () => {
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
    expect(row.method?.split("הסיפור להקראה: ")[1]?.length ?? 0).toBeGreaterThan(100);
    expect(row.subjects).toEqual([subject]);
    expect(row.levels).toEqual(levels);
    expect(findResource(row.topic)).toMatchObject({ band: age, subject });
    expect(findTeachingSource(row.slug)).toMatchObject({
      lesson: row.topic, title: expect.stringContaining("3 and 4-year-olds"),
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

it("matches each answer to a story detail or an acceptable demonstration", () => {
  const outcomes = {
    "paper-boat": ["דג מצויר", "קיפלה סירה", "הדג בסירה לפני", "נקפל, נושיב דג ונשיט"],
    "moon-window": ["ירח מנייר", "אחרי שהירח נעלם", "מסירים את הכיסוי", "ירח אחד"],
    "breakfast-knock": ["יעל", "שתקו", "בשקט ואז מקישים פעם אחת", "פעמיים, נרים אצבע"],
    "mittens": ["בתוך הסל", "כובע", "הצידה", "החליקה ונראתה כמו אוזן"],
    "wet-bench": ["טיפות", "האצבעות נרטבו", "הכיסא מתחת לגגון", "היד נשארת יבשה"],
    "rolling-apple": ["התפוח", "לא היה שם מחסום", "עוצרים את האצבע", "לפניו"],
    "sleeping-puppy": ["פילים", "פקח עין אחת", "יוכל לישון", "בלי להשמיע קול"],
    "empty-chair": ["סמי", "המקום שלו", "המושב הריק", "ברוכים הבאים להצגה"],
    "red-paint": ["גג", "הזנב של העפיפון", "הפינה האחרונה", "בינתיים"],
    "echo-hill": ["רם", "ליד הגזע", "צהוב", "אני רוצה"],
  };
  const stories = new Set<string>();
  for (const [id, clues] of Object.entries(outcomes)) {
    const slug = "story34-" + id;
    const story = worksheetEntries().find(row => row.slug === slug)?.method;
    expect(story).toBeTruthy();
    stories.add(story!);
    const key = answers[slug as keyof typeof answers];
    clues.forEach((clue, i) => expect(key[i].answer, slug).toContain(clue));
  }
  expect(stories.size).toBe(10);
});
