import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

// Use the data printed for pupils. Validate numerical answers from the rows,
// and check the reasoning (including the limits of each observation).
const cases:Record<string, RegExp[]> = {
  snail:[/שיח.*ברז/,/שיח.*לחות.*צל/,/ברז/,/^לא.*בצהריים/],
  reed:[/מזרח/,/צפופים.*שקטה/,/דרומית שקטה/,/מערב.*ייתכן.*דרום/],
  seedling:[/6 שעות/,/עגולה.*שעתיים.*בארוכה.*לחות/,/א במרובעת.*ב בעגולה/,/מרובעת והארוכה/],
  tadpole:[/גדר/,/אין בה מזון/,/עץ.*יום אחד/,/^לא.*עץ.*סלע/],
  nectar:[/חצר/,/אחר הצהריים אין/,/מהגן לחצר.*מהפארק לחצר/,/^לא.*בבוקר/],
  meadow:[/ביקורים/,/במזרח.*במערב.*אחד/,/^כן.*יותר/,/^לא.*חסרים/],
  crossing:[/אחרי סלילת.*לפני פתיחת/,/חציות/,/^כן.*חציות/,/^לא.*יותר מפעם/],
  shade:[/שתילים/,/שתילים נוספים/,/עבה.*כוסות מים/,/^לא.*יותר מים/],
  puddle:[/ימים/,/ימים/,/איסוף.*אסימון אחד/,/אסימונים/],
  nest:[/תיבות/,/תיבות/,/קנים.*שניים פחות/,/חלקי.*באביב הבא.*משני הסוגים/],
};
const rows=(key:string)=>worksheetTable("habitat-"+key)!.rows;
it("keeps ten Hebrew field investigations in grade three environmental science with four complete levels",()=>{
 const prompts=new Set<string>();
 for(const [i,[key,rules]] of Object.entries(cases).entries()){
  const slug="habitat-"+key;
  const topic=i<5?"habitat-needs-evidence":"habitat-change-solutions";
  const actual=worksheetEntries().filter(e=>e.slug===slug);
  expect(actual).toHaveLength(1);
  expect(actual[0].band).toBe("ג");
  expect([...actual[0].subjects]).toEqual(["מדעי הסביבה"]);
  expect(findTeachingSource(slug)).toMatchObject({lesson:topic,printLabel:"NGSS Grade 3, 3-LS4-"+(i<5?3:4)+", p. 6"});
  const sheet=sheets.find(w=>w.slug===slug)!;
  expect(sheet.topic).toBe(topic);
  expect(sheet.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
  expect(rows(key)).toHaveLength(3);
  expect(bank[slug]).toHaveLength(4);
  bank[slug].forEach(({prompt,answer,why},j)=>{
   expect(prompt).toBe(sheet.stages[j].prompt);
   expect(answer,slug+" "+j).toMatch(rules[j]);
   expect(why.length).toBeGreaterThan(23);
   prompts.add(prompt.split(" · ")[1]);
  });
 }
 expect(prompts.size).toBe(40);
});

it("recalculates suitability, changes, comparisons and budget limits independently from pupil tables",()=>{
 const sites=(k:string,test:(a:string,b:string)=>boolean)=>rows(k).filter(([,a,b])=>test(a,b)).map(r=>r[0]);
 expect(sites("snail",(a,b)=>a==="לחה" && b==="צל")).toEqual(["מתחת לשיח"]);
 expect(sites("reed",(_,b)=>b==="שקטה")).toEqual(["מערב"]);
 expect(sites("reed",(_,b)=>b!=="רועשת")).toEqual(["מערב","דרום"]);
 expect(sites("seedling",(a,b)=>+a>=4 && b==="לחה")).toEqual(["מרובעת"]);
 expect(sites("seedling",(a,b)=>+a<=3 && b==="לחה")).toEqual(["עגולה"]);
 expect(sites("seedling",a=>+a>=4)).toEqual(["מרובעת","ארוכה"]);
 expect(sites("tadpole",(a,b)=>+a>=9 && b==="יש")).toEqual(["ליד העץ"]);
 expect(sites("tadpole",(a,b)=>+a-2>=9 && b==="יש")).toEqual([]);
 expect(sites("nectar",(a)=>a==="יש")).toEqual(["גן","פארק"]);
 expect(sites("nectar",(_,b)=>b==="יש")).toEqual(["חצר"]);
 const col=(k:string,n:number)=>rows(k).map(r=>Number(r[n]));
 const numbers=(k:string)=>bank["habitat-"+k].map(t=>t.answer.match(/\d+/g)?.map(Number)??[]);
 const days=col("tadpole",1);
 expect(days[2]-9).toBe(1);
 expect(numbers("tadpole")).toEqual([[Math.max(...days)],[],[],[days[2]-2,days[0]-2]]);
 const [start,cut,end]=col("meadow",1),west=col("meadow",2);
 expect(west[2]-west[1]).toBe(1);
 expect(numbers("meadow")).toEqual([[cut],[end-cut],[end-west[2]],[start-end]]);
 const path=col("crossing",1);
 expect(path.map((n,i)=>n+col("crossing",2)[i])).toEqual([10,10,10]);
 expect(numbers("crossing")).toEqual([[],[path[0]-path[1]],[path[2]],[]]);
 const upright=col("shade",2),water=col("shade",1);
 expect(water[2]).toBeGreaterThan(water[1]);
 expect(numbers("shade")).toEqual([[upright[1]],[upright[1]-upright[0]],[water[1]],[]]);
 const cost=(min:number)=>Math.min(...rows("puddle").filter(r=>+r[1]>=min).map(r=>+r[2]));
 const dry=col("puddle",1)[0];
 expect(5-cost(8)).toBe(1);
 expect(numbers("puddle")).toEqual([[dry],[8-dry],[],[cost(9)-5]]);
 const boxes=col("nest",2)[2],holes=col("nest",1);
 expect(holes[0]-holes[2]-boxes).toBe(2);
 expect(numbers("nest")).toEqual([[boxes],[6-boxes],[boxes+holes[2]],[]]);
});
