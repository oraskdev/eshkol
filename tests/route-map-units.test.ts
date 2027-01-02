import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const slug = "route-map-units";
const topic = "map-scale-real-distance";

it("links the geography application to the grades 4–6 map lesson", () => {
  const entries = worksheetEntries(worksheets, resources).filter(w => w.slug === slug);
  expect(entries).toMatchObject([{topic, band:"ד׳–ו׳", levels:["יישום"], subjects:["גאוגרפיה"]}]);
  const lessons = resources.filter(r => r.slug === topic);
  expect(lessons).toMatchObject([{band:entries[0].band, subject:"גאוגרפיה וקריאת מפות"}]);
  expect(findTeachingSource(slug, topic)?.url).toBe("https://www.usgs.gov/publications/map-scales");
  const date = measurementRevisions["/worksheets/" + slug];
  expect(date).toBeTruthy();
  expect(date).toBe(measurementRevisions["/learn/" + topic]);
});

it("recomputes the trail, shortcut difference, rescaling and out-and-back detour", () => {
  const read = (file:string) => JSON.parse(readFileSync("src/lib/learning/worksheet-" + file + ".json","utf8"));
  const sheet = read("index").find((w:{slug:string}) => w.slug === slug);
  const tasks: {prompt:string, answer:string, why:string}[] = read("answers")[slug];
  expect(tasks).toHaveLength(4);
  expect(sheet.preview).toBe(tasks[0].prompt);
  const numbers = (s:string) => s.replaceAll(",", "").match(/\d+/g)?.map(Number) ?? [];
  const [[scale, first, second], [direct], [otherScale], [limit, branch]] =
    tasks.map(t => numbers(t.prompt));
  const oneWay = (first + second) * scale;
  const fullTrip = 2 * (oneWay + branch);
  expect(tasks.map(t => numbers(t.answer))).toEqual([
    [first * scale, second * scale],
    [oneWay - direct * scale],
    [oneWay / otherScale],
    [fullTrip, fullTrip - limit],
  ]);
  expect(tasks[2].answer).toContain("ס״מ");
  expect(oneWay * 2).toBeLessThan(limit);
  expect(fullTrip).toBeGreaterThan(limit);
  expect(tasks[3].answer).toMatch(/^לא/);
  expect(tasks.every(t => t.why.trim().length > 0)).toBe(true);
});
