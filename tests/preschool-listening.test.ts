import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const cohorts = [
  ["גן 5–6", "שפה וסיפור", "story56-", "year 1"],
  ["גן 3–4", "מודעות לצליל", "sound34-", "3 and 4-year-olds"],
  ["גן 2–3", "מודעות לצליל", "listen23-", "Birth to 3"],
];

it.each(cohorts)("covers %s %s without relying on general preschool entries", (band, subject, prefix, scope) => {
  const rows = worksheetEntries().filter(row => row.band === band && row.subjects.includes(subject));
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(rows.filter(row => row.levels.includes(level)).map(row => row.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(slug => union.add(slug));
  }
  expect(union).toEqual(new Set(rows.map(row => row.slug)));
  const batch = worksheetEntries().filter(row => row.slug.startsWith(prefix));
  expect(batch).toHaveLength(prefix === "story56-" ? 9 : 10);
  const prompts = new Set<string>();
  for (const row of batch) {
    expect(row.band).toBe(band);
    expect(row.subjects).toEqual([subject]);
    expect(row.levels).toEqual(levels);
    expect(findResource(row.topic)).toMatchObject({ band, subject });
    expect(findTeachingSource(row.slug)).toMatchObject({ lesson: row.topic, title: expect.stringContaining(scope) });
    const key = answers[row.slug as keyof typeof answers];
    expect(key).toHaveLength(4);
    key.forEach(({prompt, answer, why}, i) => {
      expect(prompt.startsWith(levels[i] + " · ")).toBe(true);
      expect(answer.trim().length).toBeGreaterThan(2);
      expect(why.length).toBeGreaterThan(14);
      prompts.add(prompt.split(" · ")[1]);
    });
  }
  expect(prompts.size).toBe(batch.length * 4);
});

it("keeps spoken word answers faithful to the Hebrew sounds", () => {
  expect(answers["sound34-station"][1].answer).toContain("שלוש");
  expect(answers["sound34-rain"][2].answer).toContain("שלוש");
  expect(answers["sound34-zoo"][2].answer).toContain("גמל");
  expect(answers["sound34-kitchen"][2].answer).toContain("צלחת");
  expect(answers["sound34-steps"][3].answer).toContain("דנה");
  expect(answers["sound34-snake"][1].answer).toContain("סבון");
  expect(answers["sound34-drum"][2].answer).toContain("מלפפון");
  expect(answers["sound34-window"][2].answer).toContain("עיפרון");
  expect(answers["sound34-sea"][2].answer).toContain("גדול");
  expect(answers["sound34-hare"][2].answer).toContain("זנב");
});

it.each(["blend-sounds-into-word", "sound-boxes-count-sounds"])(
  "keeps the linked IES source credit concise for the %s print footer",
  (topic) => {
    const source = findTeachingSource(topic);
    expect(source?.printLabel).toMatch(/^IES What Works Clearinghouse, Foundational Skills.*K–3$/);
    expect(source?.url).toContain("ies.ed.gov/ncee/wwc/");
  },
);

it("covers every preschool 5–6 story level with exact-age story lessons, including Hanukkah", () => {
  const stories = worksheetEntries().filter(r =>
    r.band === "גן 5–6" && r.subjects.includes("שפה וסיפור") &&
    findResource(r.topic)?.band === r.band && findResource(r.topic)?.subject === "שפה וסיפור"
  );
  for (const level of levels) {
    const slugs = new Set(stories.filter(r => r.levels.includes(level)).map(r => r.slug));
    expect(slugs.size).toBeGreaterThanOrEqual(10);
    expect(slugs.has("hanukkah-story-kg")).toBe(true);
  }
  expect(findTeachingSource("hanukkah-story-kg")?.lesson).toBe("story-clue-garden");
});

it("checks the speaking roles and the clues heard before and after the instrument changes", () => {
  const rows = answers["hanukkah-story-kg"];
  expect(rows.map(r => r.prompt.split(" · ")[0])).toEqual(levels);
  expect(rows[0].answer).toContain("עומר שר ונועה ניגנה");
  const props = [
    { name: "התוף", round: true, bells: false },
    { name: "החישוק", round: true, bells: true },
    { name: "המקל", round: false, bells: true },
  ];
  expect(rows[1].answer).toEqual(props.filter(p => p.bells).map(p => p.name).join(" ו") + ".");
  expect(props.filter(p => p.round && p.bells).map(p => p.name)).toEqual(["החישוק"]);
  expect(rows[2].answer).toContain("בחישוק עם הפעמונים");
  const final = props.filter(p => p.round && !p.bells);
  expect(final).toHaveLength(1);
  expect(rows[3].answer.startsWith(final[0].name + ".")).toBe(true);
  expect(rows[3].why).toContain("חיקוי של תיפוף");
});
