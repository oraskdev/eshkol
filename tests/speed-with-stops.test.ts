import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const slug = "speed-with-stops";
const topic = "average-speed-two-legs";

it("pairs the application worksheet with a middle-school physics lesson", () => {
  const entries = worksheetEntries(worksheets, resources).filter(w => w.slug === slug);
  expect(entries).toMatchObject([{topic, band:"ז׳–ט׳", levels:["יישום"]}]);
  expect(entries[0].subjects.slice().sort()).toEqual(["מדעים", "פיזיקה"]);
  const lesson = resources.filter(r => r.slug === topic);
  expect(lesson).toMatchObject([{band:"ז׳–ט׳", subject:"פיזיקה"}]);
  expect(lesson[0].method).toContain((24 / (12 / 12 + 12 / 6 + 0.5)).toFixed(2));
  expect(findTeachingSource(slug, topic)?.issuer).toBe("OpenStax");
  const date = measurementRevisions["/worksheets/" + slug];
  expect(date).toBeTruthy();
  expect(date).toBe(measurementRevisions["/learn/" + topic]);
});

it("checks the stops, both clocks, equal riding times and the last possible minute of rest", () => {
  const read = (file:string) => JSON.parse(readFileSync("src/lib/learning/worksheet-" + file + ".json","utf8"));
  const sheet = read("index").find((w:{slug:string}) => w.slug === slug);
  const tasks = read("answers")[slug];
  expect(tasks).toHaveLength(4);
  expect(sheet.preview).toBe(tasks[0].prompt);
  const times = [...sheet.method.matchAll(/(\d+):(\d+)/g)].map(([,h,m]) => Number(h)*60 + Number(m));
  const lengths = [...sheet.method.matchAll(/(\d+) ק״מ/g)].map(([,km]) => Number(km));
  const [start, stop, restart, finish] = times;
  const rides = [stop-start, finish-restart];
  const distance = lengths.reduce((sum,km) => sum + km, 0);
  const moving = rides[0]+rides[1];
  const speeds = lengths.map((km,i) => km*60/rides[i]);
  const average = (minutes:number) => distance*60/minutes;
  const numbers = (i:number) => tasks[i].answer.match(/\d+(?:\.\d+)?/g).map(Number);
  expect(numbers(0)).toEqual([rides[0], lengths[0], restart-stop, rides[1], lengths[1], distance, (finish-start)/60]);
  expect(numbers(1)).toEqual([average(finish-start), average(moving)]);
  expect(rides[0]).toBe(rides[1]);
  expect(numbers(2)).toEqual([...speeds, (speeds[0]+speeds[1])/2]);
  const minimum = Number(tasks[3].prompt.match(/\d+\.\d+/)[0]);
  const [rest] = numbers(3);
  expect(average(moving+rest)).toBeGreaterThanOrEqual(minimum);
  expect(average(moving+rest+1)).toBeLessThan(minimum);
});
