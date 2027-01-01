import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { matchesLearningBand } from "../src/lib/learning/search";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { matchWorksheet, worksheetEntries } from "../src/lib/learning/worksheet-filters";

const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const oral = [
  "arabic-rhythm-path", "arabic-syllable-puppets", "arabic-beat-conductor",
  "arabic-rhyme-doorbell", "arabic-rhyme-market", "arabic-rhyme-bridge",
] as const;
const studio = "grade-three-sound-studio";
const entries = worksheetEntries(worksheets, resources);
const bySlug = new Map(worksheets.map(w => [w.slug, w]));
const topics = new Map(resources.map(r => [r.slug, r]));

it("keeps each new worksheet with its exact cohort, source, preview and solution set", () => {
  const prompts = new Set<string>();
  for (const slug of [...oral, studio] as const) {
    const sheet = bySlug.get(slug)!;
    const entry = entries.find(e => e.slug === slug)!;
    const preschool = slug !== studio;
    expect(entry).toMatchObject({ levels, subjects: [preschool ? "ערבית" : "מדידה וזמן"] });
    expect(entry.lang).toBeFalsy();
    expect(matchWorksheet(entry, { band: preschool ? "גן 5–6" : "ג" })).toBe(true);
    for (const band of preschool ? ["גן 4–5", "א"] : ["ב", "ד"]) {
      expect(matchWorksheet(entry, { band })).toBe(false);
    }
    expect(findTeachingSource(slug, sheet.topic)?.printLabel).toContain(preschool ? "AC9LAF01" : "AC9M3M03");
    expect(measurementRevisions["/worksheets/" + slug]).toBeTruthy();
    expect(measurementRevisions["/learn/" + sheet.topic]).toBeTruthy();
    expect(sheet.preview).toBe(answers[slug][0].prompt);
    expect(sheet.stages).toEqual(answers[slug].map(({ prompt }, i) => ({ level: levels[i], prompt })));
    for (const { prompt, answer, why } of answers[slug]) {
      prompts.add(prompt.split(" · ")[1]);
      for (const text of [prompt, answer, why]) expect(text).toMatch(/[א-ת]/);
    }
  }
  expect(prompts.size).toBe(28);
});

it.each([["גן 5–6", "ערבית"], ["ג", "מדידה וזמן"]])(
  "has ten distinct Hebrew worksheets per level with matching lesson ages for %s %s",
  (band, subject) => {
    const choices = entries.filter(e => {
      const topic = topics.get(e.topic);
      return !bySlug.get(e.slug)?.lang && matchWorksheet(e, { band, subject }) &&
        e.band !== "גן" && topic && matchesLearningBand(topic.band, band);
    });
    const union = new Set<string>();
    for (const level of levels) {
      const ids = new Set(choices.filter(e => matchWorksheet(e, { level })).map(e => e.slug));
      expect(ids.size).toBeGreaterThanOrEqual(10);
      for (const id of ids) union.add(id);
    }
    expect(union).toEqual(new Set(choices.map(e => e.slug)));
  },
);

it("counts spoken vowel nuclei, including long vowels only once", () => {
  const beats = (word: string) => word.match(/[َُِ]/gu)?.length;
  for (const [id, words] of [
    [oral[0], ["تُوت", "وَلَد", "مُوز", "عِنَب"]],
    [oral[1], ["سَمَك", "مَلِك", "مَدْرَسَة"]],
    [oral[2], ["يَد", "وَرَق", "مَلْعَقَة"]],
  ] as const) {
    const text = answers[id].map(x => x.prompt).join(" ");
    for (const word of words) expect(text).toContain(word);
    expect(words.map(beats)).toEqual(id === oral[0] ? [1, 2, 1, 2] : id === oral[1] ? [2, 2, 3] : [1, 2, 3]);
  }
});

it("checks the recording schedule by walking minutes forward", () => {
  const rows = answers[studio];
  const clock = (m: number) => "08:" + m;
  expect(rows[0].answer).toContain(String(19 - 7));
  expect(rows[1].answer).toContain(clock(22 + 14 + 3));
  const starts = Array.from({ length: 60 }, (_, i) => i);
  expect(rows[2].answer).toContain(clock(starts.filter(m => m + 4 + 9 <= 55).pop()!));
  const last = starts.filter(m => m + 8 + 2 + 8 + 2 + 8 <= 58).pop()!;
  expect(rows[3].answer).toContain(clock(last));
  expect(31 - last).toBe(1);
});

it("leaves the original lesson and sibling references intact", () => {
  for (const [topic, sibling] of [
    ["ar-kg-syllable-clapping", "syllable-animals-wa2"],
    ["ar-kg-rhyming-words", "rhyme-picture-pairs-wa2"],
    ["elapsed-minutes-within-hour", "minutes-passed-clock-n6"],
  ]) {
    const source = findTeachingSource(topic);
    expect(source).toBeDefined();
    expect(source?.worksheetsOnly).toBeFalsy();
    expect(findTeachingSource(sibling, topic)).toBe(source);
  }
});

it("uses the final vowel and coda for the nursery rhyme groups", () => {
  const words = oral.slice(3).flatMap(id => answers[id].map(r => r.prompt)).join(" ");
  for (const [ending, group] of [
    ["ِير", ["سَمِير", "أَمِير", "عَصِير"]],
    ["ُوز", ["كُوز", "مُوز"]],
    ["ِين", ["تِين", "طِين", "سِكِّين"]],
    ["ُون", ["زَيْتُون", "لَيْمُون"]],
    ["َد", ["وَلَد", "بَلَد", "أَسَد"]],
    ["ِيد", ["جَدِيد", "بَعِيد", "سَعِيد"]],
  ] as const) {
    for (const word of group) {
      expect(words).toContain(word);
      expect(word.normalize("NFD").replaceAll("ّ", "").endsWith(ending)).toBe(true);
    }
  }
});
