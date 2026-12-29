import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { matchWorksheet, worksheetEntries, worksheetSourcesForBand } from "../src/lib/learning/worksheet-filters";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import tasks from "../src/lib/learning/worksheet-answers.json";
import quiz from "../src/lib/learning/additional-questions.json";

const lesson = "english-notice-evidence";
const subject = "אנגלית והבנת הנקרא";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const ids = [
  "en-entrance-exhibit", "en-lost-bottle", "en-orders-clip", "en-people-actors",
  "en-place-station", "en-contrast-notebooks", "en-choice-museum",
  "en-missing-poster", "en-time-train", "en-evidence-wildlife",
] as const;
const papers = worksheets.filter(p => p.topic === lesson);

it("links all ten reading passages to a middle-school lesson without extending their ages", () => {
  const topics = resources.filter(r => r.slug === lesson);
  expect(topics).toMatchObject([{ subject, band: "ז׳–ט׳" }]);
  expect(papers.map(p => p.slug).sort()).toEqual([...ids].sort());
  const rows = worksheetEntries(papers, topics);
  for (const band of ["גן 5–6", "ו", "ז", "ח", "ט", "י", "אקדמיה"]) {
    const eligible = ["ז", "ח", "ט"].includes(band);
    expect(worksheetSourcesForBand(rows, topics, band).has(subject)).toBe(eligible);
    for (const level of ["", ...levels]) {
      const results = rows.filter(row => matchWorksheet(row, { band, subject, level }));
      expect(new Set(results.map(row => row.slug)).size).toBe(eligible ? 10 : 0);
    }
  }
  expect(quiz[lesson][1]).toBe("שני המועדים מתאימים להוראות");
  expect(findTeachingSource(lesson)?.url).toContain("learnenglishteens.britishcouncil.org/skills/reading/a2-reading");
  expect(measurementRevisions["/learn/" + lesson]).toBeTruthy();
  for (const slug of ids) {
    const p = papers.find(w => w.slug === slug)!;
    expect(p.stages?.map(s => s.level)).toEqual(levels);
    expect(p.stages?.map(s => s.prompt)).toEqual(tasks[slug].map(t => t.prompt));
    expect(p.preview).toEqual(tasks[slug][0].prompt);
    expect(findTeachingSource(slug)).toEqual(findTeachingSource(lesson));
    expect(measurementRevisions["/worksheets/" + slug]).toBeTruthy();
  }
  for (let i = 0; i < levels.length; i++) {
    expect(new Set(ids.map(slug => tasks[slug][i].prompt)).size).toBe(10);
  }
});

it("checks the time, price and inclusive boundary independently of the solution text", () => {
  const train = tasks["en-time-train"];
  const timetable = papers.find(w => w.slug === "en-time-train")!.method!;
  const [scheduled, actual, next] = Array.from(timetable.matchAll(/(\d+):(\d+)/g), m => Number(m[1])*60 + Number(m[2]));
  const arrival = actual + 20;
  const clock = (m: number) => Math.floor(m/60) + ":" + String(m%60).padStart(2, "0");
  expect(actual - scheduled).toBe(20);
  expect(train[2].answer).toContain(clock(arrival));
  expect(next - arrival).toBe(5);
  expect(train[3].answer).toContain(clock(arrival + 7));
  const tours = [{ color: "Red", minutes: 45, stops: 1 }, { color: "Gold", minutes: 50, stops: 0 }, { color: "Green", minutes: 60, stops: 2 }];
  const allowed = tours.filter(t => t.stops && t.minutes < 60);
  expect(allowed).toHaveLength(1);
  expect(tasks["en-choice-museum"][2].answer).toContain(allowed[0].color);
  expect(tours.filter(t => t.stops && t.minutes <= 60).map(t => t.color)).toEqual(["Red", "Green"]);
  expect(tasks["en-choice-museum"][3].answer).toContain("הירוק מצטרף לאדום");
  expect([6, 9].filter(price => price <= 8).map(price => 8 - price)).toEqual([2]);
  expect(tasks["en-contrast-notebooks"][2].answer).toContain("שתי ליש״ט");
});

it("preserves evidence, sequence, direction and uncertainty in the bilingual answer keys", () => {
  const bottles = [["A", "round", "bottom"], ["B", "square", "side"], ["C", "square", "bottom"]];
  const matches = bottles.filter(([, lid, name]) => lid === "square" && name === "bottom");
  expect(matches).toHaveLength(1);
  expect(tasks["en-lost-bottle"][2].answer).toContain("Check " + matches[0][0]);
  expect(tasks["en-orders-clip"][1].answer).toBe("ג, ב, א.");
  expect(tasks["en-people-actors"][2].answer).toMatch(/hall at five.*stage at six/);
  expect(tasks["en-place-station"][3].answer).toMatch(/משמאל.*מולו/);
  expect(tasks["en-missing-poster"][3].answer).toMatch(/ריבועית.*לגובה/);
  expect(tasks["en-entrance-exhibit"][3].answer).toMatch(/מאחורי הקו.*המבזק כבוי/);
  expect(tasks["en-evidence-wildlife"][1].answer).toMatch(/thinks.*saw no animal/);
  expect(tasks["en-evidence-wildlife"][2].answer).not.toMatch(/fox/i);
});
