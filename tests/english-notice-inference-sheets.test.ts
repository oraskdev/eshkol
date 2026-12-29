import { it, expect } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { worksheetEntries, matchWorksheet, worksheetSourcesForBand } from "../src/lib/learning/worksheet-filters";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "english-notice-inference";
const ids = [
  "en-entrance-archive", "en-lost-sketch", "en-orders-revision", "en-people-representative",
  "en-place-drawer", "en-contrast-accounts", "en-choice-placement", "en-missing-grant",
  "en-time-deadline", "en-evidence-survey",
] as const;
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(w => w.topic === topic);
const lessons = resources.filter(r => r.slug === topic);

it("ties ten existing high-school papers to the same-age lesson and checks all four stages", () => {
  expect(lessons).toMatchObject([{band: "י׳–י״ב", subject: "אנגלית"}]);
  expect(papers.map(p => p.slug).sort()).toEqual([...ids].sort());
  expect(findTeachingSource(topic)?.sheets.slice().sort()).toEqual([...ids].sort());
  const entries = worksheetEntries(papers, lessons);
  for (const band of ["גן 5–6", "ו", "ט", "י", "יא", "יב", "אקדמיה"]) {
    const fits = ["י", "יא", "יב"].includes(band);
    for (const subject of ["אנגלית", "קריאה באנגלית", "אנגלית והבנת הנקרא"]) {
      expect(worksheetSourcesForBand(entries, lessons, band).has(subject)).toBe(fits);
      for (const level of ["", ...levels]) {
        const matches = entries.filter(e => matchWorksheet(e, {band, subject, level}));
        expect(matches.map(r => r.slug).sort()).toEqual(fits ? [...ids].sort() : []);
      }
    }
  }
  for (const id of ids) {
    const w = papers.find(r => r.slug === id)!;
    expect(w.stages?.map(r => r.level)).toEqual(levels);
    expect(w.stages?.map(r => r.prompt)).toEqual(answers[id].map(r => r.prompt));
    expect(w.preview).toBe(answers[id][0].prompt);
    expect(findTeachingSource(id)).toEqual(findTeachingSource(topic));
    expect(measurementRevisions["/worksheets/" + id]).toBeTruthy();
    expect(new Set(answers[id].map(t => t.why)).size).toBe(4);
  }
  for (let i = 0; i < 4; i++) {
    expect(new Set(ids.map(id => answers[id][i].prompt)).size).toBe(10);
  }
});

it("checks exceptions, reference words, spatial relations and alternative interpretations", () => {
  expect(answers["en-entrance-archive"][2].answer).toMatch(/skip the desk.*show photo ID/);
  expect(answers["en-lost-sketch"][1].answer).toContain("להיפתח");
  expect(answers["en-orders-revision"][2].answer).toContain("only after your classmate approves");
  expect(answers["en-people-representative"][1].answer).toContain("מאיה תציג");
  expect(answers["en-contrast-accounts"][3].answer).toContain("announcement came before the bell");
  expect(answers["en-missing-grant"][3].answer).toContain("השנייה חסר מידע");
  const drawers = [1, 2, 3, 4].filter(n => n > 2);
  const drawer = answers["en-place-drawer"];
  expect(drawer[2].answer).toContain("Open drawer " + drawers[0]);
  expect(drawer[3].answer).toContain(drawers.join(" וגם "));
  const studios = [{id:"K", novice:false, friday:true}, {id:"M", novice:true, friday:true}, {id:"R", novice:true, friday:false}];
  const choices = studios.filter(s => s.novice);
  expect(answers["en-choice-placement"][2].answer).toContain("Studio " + choices.find(s => s.friday)!.id);
  expect(answers["en-choice-placement"][3].answer).toContain(choices.map(s => s.id).join(" ו־"));
});

it("distinguishes inclusive limits and checks both populations against the poll", () => {
  const accept = (minutes: number, words: number) => minutes <= 17 * 60 && words <= 250;
  expect([accept(1020,250), accept(1015,251), accept(1021,240)]).toEqual([true,false,false]);
  expect(answers["en-time-deadline"][2].answer).toContain("רק הראשונה");
  expect(answers["en-time-deadline"][3].answer).toContain("one minute late");
  const missing = 30 - (11 + 7);
  for (const early of [0, missing]) {
    expect(answers["en-evidence-survey"][3].answer).toContain((11 + early) + " מול " + (7 + missing - early));
  }
});
