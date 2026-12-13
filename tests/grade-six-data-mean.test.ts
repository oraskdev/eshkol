import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = { prompt: string; answer: string; why: string };
type Sheet = { slug: string; band: string; topic: string; subjects: string[]; stages: { level: string; prompt: string }[] };
const read = (name: string) =>
  JSON.parse(readFileSync("src/lib/learning/worksheet-" + name + ".json", "utf8"));
const sheets: Sheet[] = read("index");
const tasks: Record<string, Task[]> = read("answers");
const names = ["reading-club", "seed-trays", "missing-walk", "relay-jumps", "scale-check",
  "archive-boxes", "choir-groups", "weather-log", "parcel-edit", "courtyard"].map(k => "mean-" + k);
const table = (i: number) => worksheetTable(names[i])!.rows;
const columns = (i: number) => [1, 2].map(col => table(i).map(row => Number(row[col])));
const totals = (i: number) => table(i).map(([, a, b]) => Number(a) + Number(b));
const sum = (xs: number[]) => xs.reduce((a,b) => a+b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const range = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
function check(i: number, expected: number[][], labels: (string | undefined)[] = []) {
  const solutions = tasks[names[i]];
  expect(solutions.map(t => (t.answer.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)), names[i]).toEqual(expected);
  labels.forEach((word, n) => { if (word) expect(solutions[n].answer).toContain(word); });
}
it("binds ten distinct data tables and forty tasks to the exact Year 6 subject and source",()=>{
  const prompts=new Set<string>();
  const datasets=new Set<string>();
  for(const k of names){
    const matches=sheets.filter(s=>s.slug===k);
    expect(matches).toHaveLength(1);
    const [sheet]=matches;
    expect(sheet).toMatchObject({topic:"mean-from-data-tables",band:"ו",subjects:["חשבון וקריאת נתונים"]});
    expect(findTeachingSource(k)).toMatchObject({lesson:sheet.topic,title:expect.stringContaining("Year 6")});
    expect(sheet.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(tasks[k].map(t=>t.prompt)).toEqual(sheet.stages.map(t=>t.prompt));
    const data=worksheetTable(k)!;
    expect(data.rows).toHaveLength(3);
    data.rows.forEach(r=>expect(r).toHaveLength(3));
    datasets.add(JSON.stringify(data.rows));
    tasks[k].forEach(t=>{expect(t.why.length).toBeGreaterThan(20);prompts.add(t.prompt)});
  }
  expect(prompts.size).toBe(40);
  expect(datasets.size).toBe(10);
});

it("distinguishes zero, an unknown time and a redistribution preserving the total", () => {
  const pages = totals(0);
  const moved = [pages[0], pages[1]+3, pages[2]-3];
  expect(mean(moved)).toBeLessThan(20);
  check(0, [[pages[1],20-pages[1]], [sum(pages),mean(pages)], [4*20-sum(pages)-8],
    [moved[1],moved[2],mean(moved)]], [,,, "לא"]);
  const [a,b] = columns(1);
  expect(a.indexOf(0)).toBe(1);
  expect(sum(a)).toBe(sum(b));
  check(1, [[b[a.indexOf(0)]],[mean(a),mean(b)],[mean(a.filter(n => n > 0))],[3*6-sum(a)]],
    ["באמצעי","תיקו","למגש שבו נראו נבטים"]);
  const [out,back] = columns(2);
  expect(table(2)[1][1]).toBe("?");
  const missing = 18*out.length - sum(out.filter(Number.isFinite));
  out[1] = missing;
  check(2, [[range(back)],[sum(out),missing],[missing+back[1]-40],
    [mean(out.map((n,i) => n+back[i])),mean([...out,...back])]]);
});

it("checks the strict threshold, calibration corrections and indivisible folder groups", () => {
  const [a,b] = columns(3);
  const fourth = Math.floor(115*4-sum(b))+1;
  expect(a[1]).toBe(b[1]);
  expect(mean(a)).toBe(mean(b));
  expect(range(a)).toBeLessThan(range(b));
  expect(mean([...b, fourth-1])).toBeLessThanOrEqual(115);
  expect(mean([...b, fourth])).toBeGreaterThan(115);
  check(3, [[a[1],b[2]-a[2]],[mean(a),mean(b)],[range(a),range(b)],[fourth]],
    ["גל הקדים","תיקו","טל יקבל"]);
  const raw = columns(4)[1];
  const corrected = raw.map((n,i) => n-(table(4)[i][1]==="א" ? 6 : 0));
  check(4, [[corrected[0],corrected[1]],[mean(raw)],[mean(corrected),mean(raw)-mean(corrected)],
    [mean(raw.map(n => n-6))]],["כוכב"]);
  const boxes = totals(5), target = mean(boxes), types = columns(5).map(sum);
  expect(types.every(n => n%boxes.length !== 0)).toBe(true);
  check(5, [[boxes[0],boxes[1]],[target],[sum(boxes.map(n => Math.max(0, n-target)))],types],
    [,, "מהכחול לירוק","לא"]);
});

it("checks individual weighting, rain days, the duplicate scan and participation bounds", () => {
  const [sizes,times] = columns(6);
  const people = sizes.flatMap((n,i) => Array<number>(n).fill(times[i]));
  const minutes = sizes.map((n,i) => n*times[i]);
  check(6, [[people.length,people.filter(n=>n>20).length],[minutes[1],minutes[2]],
    [sum(people),mean(people)],[mean(times),(sum(people)-people.length*mean(times))/people.length]]);
  const rain = columns(7).flat(), wet = rain.filter(n=>n>0);
  expect(mean([...rain,4])).toBeLessThan(4);
  check(7, [[wet.length,rain.length-wet.length],[sum(rain),mean(rain)],
    [mean(wet),mean(wet)/mean(rain)],[7*4-sum(rain)-4]], [,,, "לא"]);
  const [bags,cards] = columns(8);
  const count = sum(bags)-1, total = sum(cards)-8;
  expect(total%count).toBe(7);
  expect(count).toBe(8);
  expect((sum(cards)-7)/count).toBe(sum(cards)/sum(bags));
  check(8, [[sum(bags),sum(cards)],[bags[1]-1,cards[1]-8],[count,total,Math.floor(total/count)],
    [(sum(cards)-7)/count]], [,, "ושבע שמיניות"]);
  const [first,second] = columns(9), changes = second.map((n,i)=>n-first[i]);
  const peak = Math.max(...changes);
  const throwing = [first[2],second[2]];
  check(9, [[peak],[sum(first),sum(second),mean(second)],[mean(throwing),18-sum(throwing)],
    [Math.max(sum(first),sum(second)),sum(first)+sum(second)]],[table(9)[changes.indexOf(peak)][0]]);
});
