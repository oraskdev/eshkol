import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import answers from "../src/lib/learning/worksheet-answers.json";

const slug = "median-outlier";
const tasks = answers[slug];

it("gives the waiting-time worksheet four distinct tasks and a matching statistics lesson", () => {
  const sheet = worksheets.find(w => w.slug === slug)!;
  const subject = "סטטיסטיקה";
  expect(sheet).toMatchObject({band:"ז׳–ט׳", subjects:[subject], topic:"replace-or-add-median"});
  expect(resources.find(r=>r.slug === sheet.topic)).toMatchObject({band:sheet.band, subject});
  expect(findTeachingSource(slug)?.lesson).toBe(sheet.topic);
  expect(sheet.stages?.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
  expect(sheet.stages?.map(s=>s.prompt)).toEqual(tasks.map(t=>t.prompt));
  expect(new Set(tasks.map(t=>t.prompt.split(" · ")[1])).size).toBe(4);
  expect(tasks.every(t=>t.why.length>40)).toBe(true);
  expect(sheet.preview).toBe(tasks[0].prompt);
});

it("distinguishes a corrected wait from a sixth customer and solves for the missing wait", () => {
  const values = worksheets.find(w=>w.slug===slug)!.method.match(/\d+/g)!.map(Number);
  expect(values).toEqual([5,2,6,4,3]);
  const total = (v:number[]) => v.reduce((sum,x)=>sum+x,0);
  const median = (v:number[]) => {
    const a = [...v].sort((x,y)=>x-y);
    return (a[Math.floor(a.length/2)] + a[Math.floor((a.length-1)/2)])/2;
  };
  const corrected = values.map(x=>x===6?26:x);
  const extended = [...values,26];
  const missing = extended.length*8 - total(values);
  expect(tasks[0].answer).toBe(`חציון ${median(values)} דקות, ממוצע ${total(values)/values.length} דקות.`);
  expect(tasks[1].answer).toBe(`${corrected.length} מדידות. החציון נשאר ${median(corrected)} דקות והממוצע עלה ל־${total(corrected)/corrected.length} דקות.`);
  expect(total(extended)).toBe(46);
  expect(tasks[2].answer).toContain(`חציון ${median(extended)} דקות וממוצע 7 ושני שלישים דקות`);
  expect(total(extended)/extended.length).toBe(7+2/3);
  expect(values.every(x=>Math.abs(x-median(extended)) < Math.abs(x-total(extended)/extended.length))).toBe(true);
  expect(tasks[3].answer).toContain(`חיכה ${missing} דקות`);
  expect(median([...values,missing])).toBe(4.5);
  expect(total([...values,missing])/6).toBe(total(corrected)/5);
});

it("preserves the supplied language tags and leaves Hebrew unmarked", () => {
  expect(worksheets.find(w=>w.slug===slug)?.lang).toBeUndefined();
  expect(new Set(worksheets.map(w=>w.lang))).toEqual(new Set([undefined,"ar","ru"]));
});
