import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { findResource } from "../src/lib/learning/catalog";

const age = "גן 3–4";
const subject = "חשיבה מתמטית";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const topics = ["count-once-at-preschool", "more-less-by-pairing"];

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
  expect(sheets).toHaveLength(7);
  const prompts = new Set<string>();
  for (const row of sheets) {
    expect(row.band).toBe(age);
    expect(row.subjects).toEqual([subject, "מתמטיקה"]);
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
  expect(prompts.size).toBe(28);
});

it("checks quantities after each action including skipped counts, spacing and one-to-one matches", () => {
  const numbers = ["אפס", "אחד", "שני", "שלוש", "ארבע", "חמש"];
  const check = (key: keyof typeof answers, counts: string[]) => {
    const rows = answers[key];
    expect(rows).toHaveLength(counts.length);
    counts.forEach((count, i) => expect(rows[i].answer).toContain(count));
  };
  const dolls = answers["play-count-sleepy-bears"];
  expect(dolls[0].answer).toContain("אחד");
  expect(dolls[1].answer).toContain("שתיים");
  expect(dolls[2].answer).toContain("שלושה");
  expect(dolls[3].answer).toContain("שלושה");
  const claps = answers["play-count-clap-echo"];
  expect(claps[0].answer).toContain("אחת");
  expect(claps[1].answer).toContain("שתי");
  expect(claps[2].answer).toContain("שלוש");
  expect(claps[3].answer).toContain("שתיים");
  check("play-count-laundry-basket", ["שני גרביים", "שלושה גרביים", "שלושה גרביים", "ארבעה"]);
  check("play-count-five-parking-places", ["שתי מכוניות", "שני מקומות", "חמש מכוניות", "ארבע"]);
  const picnic = answers["play-count-picnic-plates"];
  expect(picnic[0].answer).toContain("השלישי");
  expect(picnic[1].answer).toContain("פחות צלחות");
  expect(picnic[2].answer).toContain("אחת");
  expect(picnic[3].answer).toContain("שני אורחים ושתי צלחות");
  const books = answers["play-count-books-spread-out"];
  expect(books[0].answer).toContain("שלושה");
  expect(books[1].answer).toContain("הרחוקה");
  expect(books[2].answer).toContain("שלושה זוגות");
  expect(books[3].answer).toContain("רווחים בין הקרובים");
  const hats = answers["play-count-hat-shop"];
  expect(hats[0].answer).toContain(numbers[2]);
  expect(hats[1].answer).toContain(numbers[4 - 2]);
  expect(hats[2].answer).toContain(numbers[4 - 3]);
  expect(hats[3].answer).toContain("המדף ריק");
});
