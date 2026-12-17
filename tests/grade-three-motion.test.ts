import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

const cases: Record<string, RegExp[]> = {
  swing: [/באמצע/,/שער/,/העץ/,/גם אחרי העץ וגם אחרי השער/],
  bowl: [/בשמאל/,/סנטימטרים/,/בשמאל.*ובימין/,/לא.*תחתית/],
  beacon: [/בשנייה/,/בשתי הבדיקות/,/חלון.*דלת/,/לדלת.*לא לחלון/],
  train: [/בשנייה/,/לפי הסדר/,/שלישית/,/בשנייה/],
  wheel: [/השני/,/בראשון ובשלישי/,/א משמאל.*ב מימין/,/אי אפשר.*כיווני הסיבוב/],
  cart: [/בניסוי א/,/בניסוי ב.*ימינה/,/נחליש.*שמאלה.*שווה/,/א עם ב.*שתי הדחיפות/],
  ribbons: [/הלבן/,/בניסיון א.*במנוחה/,/ימינה בניסיון ב ושמאלה בניסיון ג/,/במנוחה כמו בניסיון א/],
  sail: [/בסבב א/,/א.*במנוחה.*ב.*ימינה/,/^חזקה/,/לא.*א.*שניהם פועלים/],
  track: [/מהזינוק/,/ואחר כך/,/השני.*קצר יותר באותו זמן/,/לא.*גדל.*המגע/],
  fair: [/בבדיקה ב/,/א וג/,/סנטימטרים/,/חלשה על בד.*עגלה.*התחלה.*זמן/],
};
const rows=(key:string)=>worksheetTable("motion-"+key)!.rows;
it("assigns the ten motion investigations only to Grade 3 physics and its science parent",()=>{
 const prompts=new Set<string>();
 for(const [i,[key,rules]] of Object.entries(cases).entries()){
  const slug="motion-"+key;
  const topic=i<5?"motion-repeat-pattern":"pushes-in-balance";
  const actual=worksheetEntries().filter(e=>e.slug===slug);
  expect(actual).toHaveLength(1);
  expect(actual[0].band).toBe("ג");
  expect([...actual[0].subjects]).toEqual(["פיזיקה","מדעים"]);
  expect(findTeachingSource(slug)).toMatchObject({lesson:topic,printLabel:"NGSS Grade 3, 3-PS2-"+(i<5?2:1)+", p. 2"});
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
it("derives the trajectories and comparisons from the printed observations",()=>{
 const values=(key:string)=>rows(key).map(row=>row.map(Number));
 const numbers=(key:string)=>bank["motion-"+key].map(task=>task.answer.match(/\d+/g)?.map(Number)??[]);
 const swing=rows("swing").flatMap(row=>row.slice(1).flatMap(cell=>cell.split(" ואז ")));
 const cycle=swing.slice(0,4);
 expect(swing).toEqual([...cycle,...cycle,...cycle.map((v,i)=>i===2?"חסר":v)]);
 expect(cycle).toEqual(["עץ","אמצע","שער","אמצע"]);
 const bowl=values("bowl").flatMap(row=>row.slice(1));
 expect(bowl.slice(1)).toEqual(bowl.slice(0,-1).map(n=>n-1));
 expect(numbers("bowl")).toEqual([[bowl[2]],[bowl[1]-bowl[5]],[bowl[5]-1,bowl[5]-2],[]]);
 const lights=values("beacon");
 const gaps=lights.map(([,w,d])=>d-w);
 const delta=lights[1][1]-lights[0][1];
 expect(lights[2][1]-lights[1][1]).toBe(delta);
 expect(new Set(gaps).size).toBe(1);
 expect(numbers("beacon")).toEqual([[lights[1][1]],[delta],[],[gaps[0]]]);
 expect(lights[2].slice(1).map(t=>t+delta)).toEqual([20,23]);
 const train=values("train"),times=train.map(([,a,b])=>b-a);
 const back=train[1][1]-train[0][2];
 expect(back).toBe(train[2][1]-train[1][2]);
 expect(times[2]).toBeGreaterThan(times[0]);
 expect(numbers("train")).toEqual([[train[2][1]],times,[times[2]-times[0]],[train[2][2]+back]]);
 const cw=["למעלה","ימין","למטה","שמאל"];
 expect(rows("wheel").map(row=>row.slice(1))).toEqual([0,1,2].map(n=>[cw[n],cw[(4-n)%4]]));
 expect([cw[3],cw[1]]).toEqual(["שמאל","ימין"]);
});
it("separates direction of travel from direction of push and changes one condition at a time",()=>{
 const sign=(s:string)=>s==="חזקה"?2:1;
 const resultant=([,right,left]:string[])=>Math.sign(sign(right)-sign(left));
 expect(rows("cart").map(resultant)).toEqual([0,1,-1]);
 expect(rows("cart")[0][2]).toBe(rows("cart")[1][2]);
 expect(rows("ribbons").map(row=>Math.sign(row.slice(1).reduce((s,t)=>s+(t==="ימינה"?1:-1),0)))).toEqual([0,1,-1]);
 const sail=rows("sail");
 expect(sail.slice(0,2).map(resultant)).toEqual([0,1]);
 expect(["חזקה","חלשה"].filter(x=>resultant(["",sail[2][1],x])<0)).toEqual(["חזקה"]);
 const x=rows("track").map(r=>Number(r[1]));
 expect(x[2]-x[1]).toBeGreaterThan(0);
 expect(x[2]-x[1]).toBeLessThan(x[1]-x[0]);
 expect(bank["motion-track"].map(t=>t.answer.match(/\d+/g)?.map(Number)??[])).toEqual([[x[1]],[x[1]-x[0],x[2]-x[1]],[],x.slice(1)]);
 expect(rows("fair").filter(r=>r[1]==="עץ").map(r=>r[0])).toEqual(["א","ג"]);
 expect(rows("fair").filter(r=>r[1]==="בד")).toEqual([["ב","בד","חזקה"]]);
 expect(Number(bank["motion-fair"][2].answer.match(/\d+/)?.[0])).toBe(9-5);
});
