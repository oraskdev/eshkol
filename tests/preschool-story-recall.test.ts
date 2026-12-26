import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const topics = ["story-pause-and-predict", "two-events-retell"];
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const age = "גן 4–5";

it("offers ten story worksheets per level without counting general preschool sheets", () => {
  const rows = worksheetEntries().filter(w => w.band === age && w.subjects.includes("שפה וסיפור"));
  for (const level of levels) {
    expect(new Set(rows.filter(w => w.levels.includes(level)).map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  }
  const stories = rows.filter(w => topics.includes(w.topic));
  expect(stories).toHaveLength(7);
  for (const w of stories) {
    expect(w.levels).toEqual(levels);
    // The printable renders the method and stages, while the catalogue intro stays online.
    expect(w.method?.split("הסיפור להקראה: ")[1]?.length ?? 0).toBeGreaterThan(65);
    expect(w.subjects).toEqual(["שפה וסיפור"]);
    expect(findResource(w.topic)).toMatchObject({ band: age, subject: "שפה וסיפור" });
    const years = w.topic === topics[0] ? 4 : 5;
    expect(findTeachingSource(w.slug)?.url).toBe("https://www.cdc.gov/act-early/milestones/" + years + "-years.html");
  }
});

it("anchors oral retelling in each story and explains why the sequence works", () => {
  const clues = {
    "tell-drum-pause": ["קפץ", "בלי לזוז", "עצר וחזר", "לזחול"],
    "tell-puddle-boot": ["בשלולית", "עקבות רטובים", "מצאתי אותך", "לא יהיו עקבות"],
    "tell-puppet-knock": ["פעמיים", "מי שם", "חבר עם פרח", "חבר עם כדור"],
    "tell-wind-hat": ["צהוב", "השיח הנמוך", "בשתי ידיים", "סבא"],
    "tell-sock-pair": ["אחד", "ניער", "נפל", "הכרית"],
    "tell-block-bridge": ["משאית", "עלה", "הגביהה", "קודם מגביהים"],
    "tell-paper-boat": ["לדובון", "עלה", "לברווז", "לדובון"],
  };
  const prompts = new Set<string>();
  for (const [key, words] of Object.entries(clues)) {
    const stages = answers[key as keyof typeof clues];
    expect(stages).toHaveLength(4);
    stages.forEach(({prompt, answer, why}, i) => {
      expect(prompt.startsWith(levels[i] + " · ")).toBe(true);
      expect(answer).toContain(words[i]);
      expect(why.length).toBeGreaterThan(20);
      prompts.add(prompt.split(" · ")[1]);
    });
  }
  expect(prompts.size).toBe(28);
});
