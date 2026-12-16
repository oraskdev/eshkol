import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "data-groups-grade-one";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

const cases: Record<string, [number[], number[][], RegExp]> = {
  shoes: [[4,2,2], [[2],[2],[4,8],[8,4]], /פתקים/],
  seeds: [[5,3,0], [[0],[2],[8,1],[1,3]], /לא/],
  library: [[5,4], [[4],[5],[9,8],[1,4]], /ספר שיר/],
  picnic: [[4,2,3], [[2],[5],[9],[3]], /אין צורך/],
  drum: [[4,2,3], [[2],[3,4],[9],[]], /מחיאה או ברקיעה/],
  bus: [[3,4,10-3-4], [[4],[7],[3],[7]], /נשארו/],
  ribbons: [[6,2], [[2],[4],[8],[]], /להשוות את האורכים/],
  birds: [[3,3,1], [[1],[3],[4,8],[1]], /לא/],
  vote: [[3,4,2], [[2],[1],[9,5],[4]], /מחבואים/],
  buttons: [[3,2+1], [[1],[5,4],[3,3,6],[6]], /גם כלבן וגם כקטן/],
};

it("keeps the ten Grade 1 data printables on their exact subject and level assignments", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(cases).map(k => "sort-"+k).sort());
  const unique = new Set<string>();
  for (const item of entries) {
    expect(item.band).toBe("א");
    expect([...item.subjects]).toEqual(["סטטיסטיקה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"CCSS · Grade 1 · 1.MD.4"});
    const row = sheets.find(s => s.slug === item.slug)!;
    const [counts,answers,reason] = cases[item.slug.slice(5)];
    const table = worksheetTable(item.slug)!;
    expect(table.rows).toHaveLength(counts.length);
    expect(row.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[row.slug].map(t=>t.prompt)).toEqual(row.stages.map(s=>s.prompt));
    bank[row.slug].forEach(({prompt,answer,why},i)=>{
      unique.add(prompt);
      expect((answer.match(/\d+/g)??[]).map(Number),prompt).toEqual(answers[i]);
      expect(why.length).toBeGreaterThan(25);
    });
    expect(bank[row.slug][3].answer).toMatch(reason);
  }
  expect(unique.size).toBe(40);
});

it("retallies each event list against the displayed row order and checks the alternate rhythm",()=>{
  for(const key of ["shoes","library","drum","birds","vote"]){
    const slug="sort-"+key;
    const text=sheets.find(s=>s.slug===slug)!.method.split(" – ")[1].split(".")[0];
    const labels=worksheetTable(slug)!.rows.map(([name])=>name);
    const tally=(list:string)=>labels.map(label=>list.split(", ").filter(v=>v===label).length);
    expect(tally(text),slug).toEqual(cases[key][0]);
    if(key==="drum")expect(tally(bank[slug][2].answer.split(".")[0])).toEqual(cases[key][0]);
  }
});
