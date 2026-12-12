import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/time-practice-answers.json";

const hours = ["שתים עשרה", "אחת", "שתיים", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע", "עשר", "אחת עשרה"];
function read(minutes: number) {
  const suffix = new Map([[0, " בדיוק"], [5, " וחמש דקות"], [30, " וחצי"], [40, " וארבעים"], [50, " וחמישים"], [55, " וחמישים וחמש"]]);
  return hours[Math.floor(minutes / 60) % 12] + suffix.get(minutes % 60);
}
const time = (hour: number, minute = 0) => 60 * hour + minute;
const dial = (minutes: number) => minutes % 60 / 5 || 12;

it("reads half-hour movements and hidden hands on a twelve-hour dial", () => {
  const finish = time(5, 30) + 2 * 30;
  const noon = time(11, 30) + 30;
  expect(noon / 60).toBe(dial(noon));
  expect(measurementPractice("clock-hour-half-hour").slice(4).map(t => t.answer)).toEqual([
    read(time(12)), "למספר " + (time(7, 30) + 30) / 60,
    time(9, 30) - time(9) === 30 ? "השעון השני, בחצי שעה" : "",
    read(noon) + ", המחוגים חופפים", read((time(4, 30) + time(5, 30)) / 2),
    read(time(3) - 30), read(time(10, 30)) + ", על " + dial(30),
    read(finish) + ", המחוג הארוך על " + dial(finish),
  ]);
});

it("counts five-minute intervals across the hour and splits equal playing time", () => {
  const now = time(10, 25) + 3 * 5;
  expect(measurementPractice("clock-five-minute-steps").slice(4).map(t => t.answer)).toEqual([
    20 / 5 + " מרווחים, המחוג על " + dial(time(8, 20)),
    time(7) - time(6, 7 * 5) + " דקות", read(time(12, 5)),
    read(time(4, 15) - 20), read(now) + ", נותרו " + (time(11) - now) + " דקות",
    (8 - 3) * 5 + " דקות", time(10, 5) - time(9, 50) + " דקות",
    read((time(7, 30) + time(8, 10)) / 2),
  ]);
});

it("keeps the reviewed clock solutions bound to their prompts and explanations", () => {
  for (const slug of ["clock-hour-half-hour", "clock-five-minute-steps", "clock-midnight", "hourglass-events"] as const) {
    const items = measurementPractice(slug);
    expect(new Set(items.map(t => t.prompt)).size).toBe(12);
    expect(items.map(t => ({ sha256: workedTaskDigest(t), answer: t.answer }))).toEqual(reviews[slug]);
  }
});

const duration = (n: number) => n === 1 ? "דקה אחת" : n + " דקות";

it("checks midnight crossings, pauses, changes of shift and overlapping intervals", () => {
  const elapsed = (h: number, m: number, nextHour: number, nextMinute: number) =>
    time(24 + nextHour, nextMinute) - time(h, m);
  expect(measurementPractice("clock-midnight").slice(4).map(t => t.answer)).toEqual([
    elapsed(23, 46, 0, 32), elapsed(22, 48, 1, 12),
    elapsed(23, 25, 0, 40) - elapsed(23, 54, 0, 6),
    95 - elapsed(23, 30, 0, 20), 25 + 18,
    (42 - 30) / 2, 35 + 33 - elapsed(23, 55, 0, 10),
    elapsed(23, 36, 0, 24) - 12,
  ].map(duration));
});

it("reconstructs the sand timer events before measuring their separation", () => {
  const ticks = Array.from({ length: 60 }, (_, i) => i + 1);
  const common = (a: number, b: number) => ticks.filter(t => t % a === 0 && t % b === 0);
  const firstTwelve = ticks.filter(t => t <= 12 && (t % 4 === 0 || t % 9 === 0));
  const gaps = firstTwelve.slice(1).map((t, i) => t - firstTwelve[i]);
  const meetings = common(2, 5);
  expect(measurementPractice("hourglass-events").slice(4).map(t => t.answer)).toEqual([
    2 * 5 - 8, common(4, 6)[0], 2 * 3 + 7, 3 * 7 - 2 * 5,
    common(6, 9)[0] - 9, Math.min(...gaps), meetings[2] - meetings[0],
    ticks.filter(t => t > 8 && t % 3 === 0)[1] - 8,
  ].map(duration));
});
