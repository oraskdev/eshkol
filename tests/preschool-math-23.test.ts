import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const age = "גן 2–3";
const subject = "חשיבה מתמטית";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const topics = ["notice-one-more", "inside-and-outside", "compare-two-sizes"];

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

it("checks each change of quantity, position or size against the adult key", () => {
  const expected = {
    "bunny-bus": ["שעל המגבת", "שני הארנבים", "ארנב אחד", "נוריד אותו מהמגבת"],
    "laundry-line": ["בגרב אחת", "שתי גרביים", "על השטיחון", "השנייה שעל השטיחון"],
    "window-birds": ["שני ציוצים", "אצבע אחת", "מצייצים פעמיים", "עדיין שני ציוצים"],
    "picnic-bowls": ["לדובי", "לבובת הבד", "המבוגר שהצטרף", "של הדובי למבוגר"],
    "nesting-cups": ["בכוס הרחבה", "הרחבה מחזיקה את הצרה", "על התחתית", "הופכים את הרחבה בחזרה"],
    "duck-pond": ["בתוך הקערה", "הקערה ריקה", "מתחת לקערה", "הפתח למעלה"],
    "toy-ferry": ["הדובי מחכה בחוץ", "כדור הבד", "ליד הכרית השנייה", "הדובי לסל וניסע לכרית השנייה"],
    "towel-beds": ["כפות הרגליים בחוץ", "גם כפות הרגליים", "המגבת הארוכה", "הכתפיים נשארות גלויות"],
    "foam-towers": ["מעל הבית הכחול", "באותו גובה", "הבית הכחול", "הבסיס הכחול"],
    "box-doors": ["צר מדי", "בשער הירוק", "תיעצר", "מרחיקים את הקוביות"],
  };
  for (const [activity, outcomes] of Object.entries(expected)) {
    const key = answers[`toddler-math-${activity}` as keyof typeof answers];
    outcomes.forEach((outcome, i) => expect(key[i].answer).toContain(outcome));
  }
});
