import { expect, it } from "vitest";
import keys from "../src/lib/learning/worksheet-answers.json";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import practice from "../src/lib/learning/additional-questions.json";

const yes = (value: boolean) => value ? "כן" : "לא";
function verify(slug: keyof typeof keys, solved: (string | number)[]) {
  expect(keys[slug].map(row => row.answer)).toEqual(solved.map(String));
}

it("measures contiguous units independently of marks, coverage errors and leftovers", () => {
  const row = worksheetTable("unit-train-joints")!.rows[0];
  const seams = row.filter((symbol, i) => i > 0 && symbol !== row[i - 1]).length;
  verify("unit-train-joints", [new Set(row).size, seams, seams + 2]);
  const first = [1, 2, 4, 5], second = [1, 2, 2, 3];
  const target = [1, 2, 3, 4, 5, 6];
  verify("unit-gap-and-overlap", [
    target.find(cell => !first.includes(cell))!,
    second.find((cell, i) => second.indexOf(cell) < i)!,
    ["א", "ב", "ג"][[first, second, target].findIndex(attempt => attempt.join() === target.join())],
  ]);
  verify("unit-exchange-two-tickets", [4 * 2, yes(4 * 2 === 2 * 4), 3 * 4]);
  const length = 7, unit = 3;
  verify("unit-last-piece-does-not-fit", [Math.floor(length / unit), length % unit, unit - length % unit]);
  expect(practice["grade-one-repeat-a-length-unit"][1]).toBe("ארבע הנחות");
});

it("distinguishes direct questions, declaratives, calls and where their boundaries go", () => {
  verify("punctuation-key-return", ["א", "נקודה", "לא"]);
  verify("punctuation-who-is-asking", ["א", "סימן שאלה", "לא"]);
  verify("punctuation-stage-call", ["ג", "ב", "לא"]);
  const delivery = ["החבילה הגיעה", "מתי תבואו לקחת אותה"];
  verify("punctuation-split-a-delivery-note", [delivery[0].split(" ").at(-1)!, "סימן שאלה", delivery.length]);
  expect(practice["grade-two-punctuation-message-desk"][1]).toBe("נקודה");
});

it("matches weather observations by valid time, site and variable and never imputes a dry missing record", () => {
  const forecast = { issued: 8, valid: 11 };
  const readings = [{ key: "א", hour: 8 }, { key: "ב", hour: 11 }];
  verify("weather-two-clocks", [forecast.issued, readings.find(x => x.hour === forecast.valid)!.key,
    yes(readings[0].hour === forecast.valid)]);
  const reports = [
    { key: "א", site: "דרומי", hour: 10, drops: true },
    { key: "ב", site: "צפוני", hour: 10, drops: false },
    { key: "ג", site: "צפוני", hour: null, drops: true },
  ];
  const match = reports.find(x => x.site === "צפוני" && x.hour === 10)!;
  verify("weather-place-on-card", [match.key, yes(match.drops), reports[2].hour === null ? "שעה" : "מקום"]);
  verify("weather-feeling-or-thermometer", [16, 18 - 16, "לא"]);
  const log = worksheetTable("weather-missing-observer")!.rows;
  verify("weather-missing-observer", [log.filter(([, status]) => status === "בוצעה").length,
    log.find(([, , result]) => result === "לא נראו טיפות")![0], "לא"]);
  expect(practice["grade-two-weather-record-versus-forecast"][1]).toContain("בחצר בצהריים");
});

it("separates cumulative and first-seen seeds, unobserved intervals, denominators and causal hypotheses", () => {
  const log = worksheetTable("seed-diary-first-seen")!.rows.map(row => row[1].split(", "));
  const seen = new Set(log.flat());
  verify("seed-diary-first-seen", [log[1].find(seed => !log[0].includes(seed))!, seen.size, 6 - seen.size]);
  const days = [{ day: "ראשון", n: 0, root: false }, { day: "שלישי", n: 2, root: true }];
  verify("seed-diary-gap-in-visits", [days.find(day => day.root)!.day, days[1].n - days[0].n,
    yes(days.some(day => day.n === 1))]);
  const trays = [{ id: "א", n: 8, visible: 4 }, { id: "ב", n: 4, visible: 4 }];
  verify("seed-trays-share-of-start", [trays.find(x => x.n === x.visible)!.id, trays[0].n - trays[0].visible,
    yes(trays[1].visible > trays[0].visible)]);
  const changed = ["מקום", "כמות מים"];
  verify("seed-one-test-two-conditions", [3 - 2, changed.length, yes(changed.length === 1)]);
  expect(practice["seed-diary-count-germination"][1]).toBe("אחד");
});

it("reconstructs source-over, layer order and premultiplied colors from the paper inputs", () => {
  const over = (source: number, opacity: number, back: number) => source * opacity + back * (1 - opacity);
  verify("alpha-poster-readout", [180 / 3, 60 * 2 / 3, over(180, 1 / 3, 60)]);
  const first = over(200, 0.5, 40);
  verify("alpha-reverse-overlay-order", [first, over(0, 0.5, first), over(200, 0.5, over(0, 0.5, 40))]);
  const transmitted = (1 - 0.6) * (1 - 0.5);
  verify("alpha-coverage-not-a-sum", [100 * (1 - 0.6), 100 * transmitted, 100 * (1 - transmitted)]);
  const stored = 30, alpha = 0.25;
  verify("alpha-premultiplied-input-ticket", [stored / alpha, over(stored / alpha, alpha, 80), over(stored, alpha, 80)]);
  expect(practice["source-over-opacity-pixel"][1]).toBe(String(over(120, 0.5, 40)));
});

it("allows zero, one or two Hebrew month starts on a civil calendar worksheet", async () => {
  const { monthLab } = await import("../scripts/editorial/calendar-lab");
  function answer(isoDate: string) {
    return monthLab(new Date(isoDate)).sections.find(s => s.heading.includes("בלשי ראש החודש"))!.text;
  }
  expect(answer("2025-02-15T12:00Z")).toContain("אין בטבלה אפילו יום אחד");
  const twice = answer("2025-01-15T12:00Z");
  expect(twice).toMatch(/1 בינואר.*וגם 30 בינואר/);
  expect(answer("2026-12-15T12:00Z")).toContain("11 בדצמבר");
});
