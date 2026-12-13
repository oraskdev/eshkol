import { expect, it } from "vitest";
import { LOCALES, isTranslated, localePath } from "../src/lib/i18n/config";
import { candle, chartPath, lessons, marketPath, prices } from "../src/lib/learning/lemonade";
import { measuredPublicPath } from "../src/lib/growth/public-measurement";

it.each(LOCALES)("links both public lessons in %s and checks the answers against the story", async locale => {
  const t = lessons[locale];
  for (const path of [marketPath, chartPath]) {
    expect(isTranslated(path)).toBe(true);
    const url = localePath(locale, path);
    expect(await measuredPublicPath(url)).toBe(url);
  }
  expect(t.points.map(label => Number(label.match(/\d+/)?.[0]))).toEqual(prices);
  expect(t.exercise.answers[t.exercise.correct]).toBe({ he:"חצי", en:"Half", ar:"النصف", ru:"Половина" }[locale]);
  expect(Number(t.puzzle.answers[t.puzzle.correct])).toBe(candle.high - candle.low);
  expect(candle).toEqual({open:4, high:7, low:2, close:5});
  for (const task of [t.puzzle, t.exercise]) expect(new Set(task.answers).size).toBe(3);
});
