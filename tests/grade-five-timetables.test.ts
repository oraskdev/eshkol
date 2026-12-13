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
const names = ["museum-buses","theatre-reset","oven-batches","relay-clock","studio-overlap",
  "water-turns","library-desk","ferry-connection","mobile-library","clock-repair"].map(k=>"time-"+k);
function value(s:string) {
  if (!s.includes(":")) return Number(s);
  const [h,m] = s.split(":").map(Number);
  return h*60+m;
}
function rows(i:number) {
  return worksheetTable(names[i])!.rows.map(([,a,b])=>[value(a),value(b)]);
}
function verify(i:number,expected:number[][],words:string[]) {
  const solutions=tasks[names[i]];
  expect(solutions.map(t=>(t.answer.match(/\d{2}:\d{2}|\d+/g)??[]).map(value)), names[i]).toEqual(expected);
  words.forEach((word,n)=>expect(solutions[n].answer).toContain(word));
}
it("binds ten distinct timetables and forty tasks to the exact Year 5 subject and source",()=>{
  const prompts=new Set<string>();
  const schedules=new Set<string>();
  for(const k of names){
    const matches=sheets.filter(s=>s.slug===k);
    expect(matches).toHaveLength(1);
    const [sheet]=matches;
    expect(sheet).toMatchObject({topic:"reading-school-timetables",band:"ה",subjects:["חשבון וקריאת נתונים"]});
    expect(findTeachingSource(k)).toMatchObject({lesson:sheet.topic,title:expect.stringContaining("Year 5")});
    expect(sheet.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(tasks[k].map(t=>t.prompt)).toEqual(sheet.stages.map(t=>t.prompt));
    const data=worksheetTable(k)!;
    expect(data.rows).toHaveLength(3);
    data.rows.forEach(r=>expect(r).toHaveLength(3));
    schedules.add(JSON.stringify(data.rows));
    tasks[k].forEach(t=>{expect(t.why.length).toBeGreaterThan(20);prompts.add(t.prompt)});
  }
  expect(prompts.size).toBe(40);
  expect(schedules.size).toBe(10);
});
it("recomputes travel feasibility, setup delays and oven use from the printed rows",()=>{
  const [a,b,c]=rows(0);
  expect(rows(0).filter(([start,end])=>start>=492&&end+7<=540)).toEqual([b]);
  expect(c[1]-c[0]).toBeLessThan(b[1]-b[0]);
  verify(0,[[492-a[0]],[b[1]-b[0],c[1]-c[0]],[b[1]+7],[540-b[1]-7,541]],["ארז","אורן מהיר","דקל"]);
  const [d,e,f]=rows(1),gap=e[0]-d[1],delay=15-gap;
  verify(1,[[e[1]],[d[1]-d[0]],[gap,delay],[e[1]+delay,f[0]-e[1]-delay]],["ענן"]);
  const [g,h,j]=rows(2),first=h[0]-g[1],second=j[0]-h[0]-25;
  expect(h[1]).toBeNaN();
  expect(j[1]-first-second).toBe(g[0]+75);
  verify(2,[[g[1]%60,h[0]],[h[0]+25,25],[first,second,first+second],[g[0]+75]],[]);
});
it("reconstructs split times, overlapping broadcasts and watering volumes",()=>{
  const [a,b,c]=rows(3),legs=[a,b.map((t,i)=>t-a[i]),c.map((t,i)=>t-b[i])];
  const best=legs.reduce((s,l)=>s+Math.min(...l),0);
  expect(best).toBeGreaterThanOrEqual(160);
  expect(legs[2][0]).toBe(legs[2][1]);
  verify(3,[[a[1],a[1]-a[0]],legs[1],[legs[2][0],c[0]-c[1]],[best]],["ביום א","","לא","לא הושג"]);
  const [d,e,f]=rows(4);
  expect(e[1]).toBe(f[0]);
  verify(4,[[e[1]],[d[1]-d[0],f[1]-f[0]],[e[0],d[1],d[1]-e[0]],[f[1]-d[0]]],["ספורט"]);
  const [g,h,j]=rows(5),stop=h[0]+h[1],remaining=72/3-g[1]-h[1];
  expect(h[1]).toBe(Math.max(g[1],h[1],j[1]));
  verify(5,[[h[1]],[stop,stop+2],[(g[1]+h[1]+j[1])*3],[remaining,stop+2+remaining]],["בזיליקום"]);
});
it("checks coverage of shifts, connections, mobile stops and a single wrong finish",()=>{
  const [a,b,c]=rows(6),gap=c[0]-b[1];
  expect(rows(6).filter(([start,end])=>start<=570&&end>570)).toEqual([a,b]);
  expect(b[0]+gap).toBeLessThanOrEqual(a[1]);
  verify(6,[[2],[a[1]-b[0]],[b[1],c[0],gap],[b[0]+gap,c[0]]],["גל ונועם","","","כן"]);
  const departure=rows(7),changes=departure.map(([a,b])=>b-a);
  expect(changes.map(t=>t>=12)).toEqual([false,true,true]);
  expect(changes.filter(t=>t>=16)).toEqual([17]);
  verify(7,[[departure[2][1]],changes,[9+3],[]],["חוף","","אי וחוף","חוף בלבד, נותרת דקה אחת"]);
  const [d,e,f]=rows(8);
  expect(f[1]+9+12-970).toBe(1);
  verify(8,[[e[0],e[1]%60],[e[0]-d[1],f[0]-e[1]],[rows(8).reduce((s,[a,b])=>s+b-a,0)],[]],["","","","בדקה אחת"]);
  const [g,h,j]=rows(9);
  expect(rows(9).map(([s,e])=>e-s)).toEqual([40,30,40]);
  const newEnd=Math.max(j[0],Math.max(h[0],g[1]+8+5)+40+5)+40;
  verify(9,[[g[1]-g[0]],[h[0]+40],[h[0]-g[1],j[0]-h[0]-40],[newEnd]],["כן","פיסול","כן"]);
});
