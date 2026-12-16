import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string;topic:string;method:string;stages:{level:string;prompt:string}[]}[] = read("worksheet-index");
const picture = "grade-three-picture-graph-key";
const bars = "grade-three-scaled-bar-comparison";

// Reference data are in the printed row order. Derive the missing categories,
// transfers and answer values separately from the published explanations.
const tickets = [30,50,20];
const corrected = [tickets[0]+10,tickets[1]-10,tickets[2]];
const total = (ns:number[]) => ns.reduce((a,b)=>a+b,0);
const packets = Math.min(8,20,12);
const cut = 12+4+8+2-20;
const south = 36-15-12;
const start = 16+8;
const remaining = 40-10-15;
const wins = Math.floor((60-30)/10)+1;

type Case = [number,string,number[],number[][],RegExp];
const data:Record<string,Case> = {
  bicycles: [2,"שער גינה אולם",[10,4,6],[[6/2],[10-4],[10-2-(4+2)],[10+4+6,3]],/^לא/],
  notebooks: [3,"חלקות שורות משבצות",[9,15,36-9-15],[[15/3],[36-9-15],[(15-9)/3],[9+2,11%3]],/^לא/],
  cookies: [4,"קוקוס וניל תמרים",[8,20,12],[[2*4],[8+12],[packets],[8+20+12-3*packets]],/עוגיות/],
  orchard: [5,"תפוח אגס שזיף",[20,10,25],[[20/5],[25-10],[20/5-20/10],[Math.floor(25/10)]],/בשזיף.*וחצי/],
  tickets: [10,"בוקר צהריים ערב",tickets,[[total(tickets)/10],[tickets[0]+tickets[2]],corrected.slice(0,2),[total(corrected)]],/^לא/],
  studio: [2,"ריאיון שיר חידה",[12,4,8],[[4*2],[12-4],[cut],[12-cut,8]],/^לא/],
  warehouse: [3,"צפון מרכז דרום",[15,12,south],[[12/3],[south],[15+south],[24-12-south]],/מקומות/],
  trail: [4,"חורשה גשר שדה",[16,8,20],[[20/4],[start],[32-start],[start+20/2-32]],/^לא/],
  watering: [5,"תירס נענע חסה",[25,10,15],[[10/5],[25-15],[remaining],[(25-remaining)/5]],/דליים/],
  festival: [10,"ברוש אלון דקל",[40,60,30],[[6*10],[(60-40)/10],[wins],[30+wins*10]],/נקודות/],
};

it("matches each Grade 3 statistics graph to its scale, age, lesson, source and all four levels",()=>{
  const entries=worksheetEntries().filter(e=>Object.hasOwn(data,e.slug.replace(/^plot-/,"")) && e.slug.startsWith("plot-"));
  expect(entries).toHaveLength(10);
  const prompts=new Set<string>();
  for(const entry of entries) {
    const [step,names,amounts,solutions,reason]=data[entry.slug.slice(5)];
    const topic=Object.keys(data).indexOf(entry.slug.slice(5))<5 ? picture : bars;
    expect(entry.band).toBe("ג");
    expect([...entry.subjects]).toEqual(["סטטיסטיקה"]);
    expect(findTeachingSource(entry.slug)).toMatchObject({lesson:topic,printLabel:"CCSS Mathematics, Grade 3, 3.MD.B.3, p. 25"});
    const table=worksheetTable(entry.slug)!;
    expect(table.headers).toEqual(["קבוצה",...[1,2,3,4,5,6].map(n=>String(topic===picture?n:n*step))]);
    expect(table.caption).toContain(step+" יחידות");
    expect(table.rows).toEqual(names.split(" ").map(name=>[name,"","","","","",""]));
    expect(amounts.every(n=>n%step===0 && n/step<=6)).toBe(true);
    const row=sheets.find(r=>r.slug===entry.slug)!;
    expect(row.topic).toBe(topic);
    expect(row.method).toContain("לכל "+step+" ");
    expect(row.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    const tasks=bank[entry.slug];
    expect(tasks.map(t=>t.prompt)).toEqual(row.stages.map(s=>s.prompt));
    for (const [i,t] of tasks.entries()) {
      prompts.add(t.prompt);
      expect(t.answer.match(/\d+/g)?.map(Number),entry.slug).toEqual(solutions[i]);
      expect(t.why.length).toBeGreaterThan(24);
    }
    expect(tasks[3].answer).toMatch(reason);
  }
  expect(prompts.size).toBe(40);
});

it("validates the invariants behind the conclusions",()=>{
  expect(total(tickets)).toBe(total(corrected));
  expect((10+4+6)%3).not.toBe(0);
  expect(25%10).toBe(10/2);
  expect(11%3).not.toBe(0);
  expect(15+south).toBe(24);
  expect(30+10*(wins-1)).toBe(60);
  expect(30+10*wins).toBeGreaterThan(60);
});
