import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const age = "גן 2–3";
const subject = "שפה וסיפור";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const topics = ["join-a-refrain", "act-out-one-word", "choose-a-story-ending"];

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
      lesson: row.topic, title: expect.stringContaining("Birth to 3"),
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

it("grounds all four responses in each read-aloud and accepts gestures", () => {
  const outcomes = {
    "bear-gate": ["פורשים", "פתוח", "אחרי הקריאה של הארנב", "חתול"],
    "wind-hat": ["על הראש", "חזר", "היד אל הראש", "כרית"],
    "tiny-truck": ["בררר", "מהנהנים", "באותו תור", "רגע"],
    "rain-boots": ["על האף", "קטן", "אחרי הצעד בשלולית", "כתף"],
    "snail-awake": ["אצבע אחת", "מקפלים", "מוסיפים עוד אחת", "להצצה"],
    "pillow-bakery": ["כרית הספה", "לוחצות", "לחמנייה", "נריח"],
    "blanket-tug": ["באף", "אל הגוף", "לרוחב", "נעים"],
    "garden-pick": ["העלה", "מנפנפים", "העלה נשאר", "מריחה"],
    "kitten-ride": ["מיאו", "עגלה", "על הגב", "כשנגיע"],
    "quiet-light": ["עדי", "מנצנצים", "נעצום עיניים", "לנוח"],
  };
  const items = worksheetEntries().filter(row => row.slug.startsWith("story23-"));
  expect(new Set(items.map(row => row.method)).size).toBe(10);
  for (const [id, clues] of Object.entries(outcomes)) {
    const slug = "story23-" + id;
    expect(items.find(row => row.slug === slug)?.method).toContain("מחווה");
    const key = answers[slug as keyof typeof answers];
    clues.forEach((clue, i) => expect(key[i].answer, slug).toContain(clue));
  }
});
