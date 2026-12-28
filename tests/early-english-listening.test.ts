import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, worksheetSourcesForBand, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { worksheets as index } from "../src/lib/learning/worksheet-catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import questions from "../src/lib/learning/additional-questions.json";

const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const expected = {
  "en-entrance-box": [/אדומה/, /אחד.*אחד ביד/, /מעבירים.*כחולה/, /מסירים.*כחולה/],
  "en-orders-fold": [/שמש/, /מקפלים/, /שמאלי.*ימני/, /גלויה/],
  "en-people-sam": [/^סם/, /אדום.*נשאר הכחול/, /blue pen/, /קים שלחה.*לסם/],
  "en-place-pencil": [/עיפרון כחול/, /הכוס על השולחן.*בתוכה/, /^on\./, /מכניסים.*לכוס/],
  "en-time-day": [/שני/, /שלישי/, /שלישי.*כדור/, /Bring your ball/],
  "en-lost-bag": [/תיק/, /שניים/, /ירוק.*שני חתולים/, /גם.*כחול.*שני חתולים/],
  "en-contrast-cats": [/שחור/, /שחור.*לבן/, /שתי האצבעות/, /אי אפשר לדעת/],
  "en-choice-snack": [/שתי.*קטנות/, /קטנה.*גבינה/, /גדולה.*גבינה/, /לברר את הגודל/],
  "en-missing-party": [/בבית/, /שישי/, /ארבע.*שתים עשרה/, /באיזו שעה/],
  "en-evidence-rain": [/מטרייה/, /טיפות מים/, /ליד הדלת/, /לא בטוח.*שטפו/],
};
const slugs = Object.keys(expected) as (keyof typeof expected)[];
const papers = index.filter(r => r.topic.startsWith("english-listen-"));

it("keeps listening practice reachable in each primary grade without qualifying reading strands", () => {
  expect(papers.map(p => p.slug).sort()).toEqual([...slugs].sort());
  const entries = worksheetEntries().filter(r => r.slug in expected);
  for (const band of ["א", "ב", "ג", "ד"]) {
    for (const level of ["", ...levels]) {
      const matches = entries.filter(r => matchWorksheet(r, {band, level, subject:"אנגלית"}));
      expect(matches.map(r => r.slug).sort()).toEqual(band === "ד" ? [] : [...slugs].sort());
    }
    if (band === "ד") continue;
    const sources = worksheetSourcesForBand(entries, resources.filter(r => r.slug.startsWith("english-listen-")), band);
    expect(sources.has("אנגלית")).toBe(true);
    for (const label of ["אנגלית והבנת הנקרא", "קריאה באנגלית"]) expect(sources.has(label)).toBe(false);
  }
});

it("pairs the listening cues with primary lessons and worked answers for all four stages", () => {
  const prompts = new Set<string>();
  for (const [topic, answer] of Object.entries({
    "english-listen-and-act": "נוגעים בכדור",
    "english-listen-for-clues": "מספר הכוכבים",
  })) {
    expect(resources.find(r => r.slug === topic)).toMatchObject({subject:"אנגלית",band:"א׳–ג׳"});
    expect(questions[topic as keyof typeof questions][1]).toBe(answer);
    expect(papers.filter(p => p.topic === topic)).toHaveLength(5);
  }
  for (const slug of slugs) {
    const paper = papers.find(r => r.slug === slug)!;
    expect(findTeachingSource(slug)?.lesson).toBe(paper.topic);
    expect(paper.stages?.map(task => task.level)).toEqual(levels);
    expect(answers[slug].map(a => a.prompt)).toEqual(paper.stages?.map(t => t.prompt));
    answers[slug].forEach((a, i) => {
      prompts.add(a.prompt);
      expect(a.answer).toMatch(expected[slug][i]);
      expect(a.why.trim().length).toBeGreaterThan(10);
    });
  }
  expect(prompts.size).toBe(40);
});
