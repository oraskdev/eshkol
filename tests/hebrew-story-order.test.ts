import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "story-sequence-order";
const dreidel = "hanukkah-reading-grandma-dreidel";
const keys = {
  [dreidel]: ["כוכב כחול", "נפל מהשולחן", "הכוכב הכחול", "מתחת לספה"],
  "story-order-seed-v4": ["מכניסה את הזרע", "ב, ג, א", "לבסוף נפתח פרח", "ירח"],
  "morning-routine-sequence-v4": ["גרבה גרביים", "ב, ג, א", "ואחר כך פגשתי", "אי אפשר לדעת"],
  "story-order-find-mistake-t11": ["סבא נתן", "הוצאתי את הדף", "גל שטף", "ג, ב, ד, א"],
};
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];

it("keeps story order practice in the primary grades with a reading strand for the Hanukkah text", () => {
  expect(resources.find(r => r.slug === topic)).toMatchObject({ band: "א׳–ג׳", subject: "עברית" });
  const entries = worksheetEntries().filter(r => Object.hasOwn(keys, r.slug));
  for (const band of ["א", "ב", "ג", "ד"]) {
    for (const level of ["", ...levels]) {
      const matches = (subject: string) => entries.filter(r => matchWorksheet(r, { band, level, subject })).map(r => r.slug).sort();
      expect(matches("עברית")).toEqual(band === "ד" ? [] : Object.keys(keys).sort());
      expect(matches("עברית והבנת הנקרא")).toEqual(band === "ד" ? [] : [dreidel]);
    }
  }
});

it("matches each printed stage to its question and worked answer", () => {
  const prompts = new Set<string>();
  for (const slug of Object.keys(keys) as (keyof typeof keys)[]) {
    const paper = worksheets.find(r => r.slug === slug)!;
    expect(paper.topic).toBe(topic);
    expect(findTeachingSource(slug, paper.topic)?.url).toContain("ies.ed.gov/ncee/wwc/");
    expect(paper.stages?.map(r => r.level)).toEqual(levels);
    expect(paper.preview).toBe(answers[slug][0].prompt);
    expect(answers[slug]).toHaveLength(4);
    answers[slug].forEach(({ prompt, answer, why }, i) => {
      expect(paper.stages?.[i].prompt).toBe(prompt);
      expect(answer).toContain(keys[slug][i]);
      expect(why.trim().length).toBeGreaterThan(20);
      prompts.add(prompt);
    });
  }
  expect(prompts.size).toBe(16);
});
