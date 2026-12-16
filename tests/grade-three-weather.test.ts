import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

const cases: Record<string, RegExp[]> = {
  rain: [/שלישית/,/טיפות/,/בכולן/,/בחורף השני.*ללא גשם/],
  wind: [/משבצות/,/מזרח.*קבוע.*מערב עלה/,/בקרים/,/מערב.*לצפון ולמזרח/],
  thermometer: [/בחורף/,/סתיו.*חורף.*אביב/,/האביב בלבד/,/^לא.*בחורף.*בסתיו/],
  clouds: [/בקרים/,/בקרים/,/נוספים/,/חורף.*יתרון.*סתיו/],
  gauges: [/בחורף/,/סתיו.*חורף/,/מילימטרים/,/לא בהכרח.*ביום אחד.*בשני/],
  coasts: [/מפרץ/,/צדף.*יותר.*סלע/,/צדף/,/צדף ומפרץ/],
  seasons: [/בגבעות/,/באי.*במישור.*בגבעות/,/לאי/,/לא.*חסרים/],
  islands: [/שחף/,/דקל ואלמוג/,/אלמוג בלבד/,/בעונה החמה יישארו/],
  fog: [/בנמל/,/העמק.*הרכס/,/הרכס/,/ימים שונים/],
  snow: [/ביער/,/ימים/,/כיסוי שלג.*הפסגה/,/היער.*בירידה.*הפסגה בכיסוי.*להישאר/],
};
const rows=(key:string)=>worksheetTable("weather-"+key)!.rows;
it("keeps ten Hebrew weather investigations in grade three Earth science with four complete levels",()=>{
 const prompts=new Set<string>();
 for(const [i,[key,rules]] of Object.entries(cases).entries()){
  const slug="weather-"+key;
  const topic=i<5?"weather-season-chart":"weather-climate-regions";
  const actual=worksheetEntries().filter(e=>e.slug===slug);
  expect(actual).toHaveLength(1);
  expect(actual[0].band).toBe("ג");
  expect([...actual[0].subjects]).toEqual(["מדעי כדור הארץ","מדעים"]);
  expect(findTeachingSource(slug)).toMatchObject({lesson:topic,printLabel:"NGSS Grade 3, 3-ESS2-"+(i<5?1:2)+", p. 7"});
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

it("recomputes the keys from the displayed data, including missing values and overlapping events", () => {
  const data = (key: string) => rows(key).map(([,a,b]) => [Number(a),Number(b)]);
  const answers = (key: string) => bank["weather-"+key].map(t=>t.answer.match(/\d+/g)?.map(Number) ?? []);
  const rain = data("rain");
  const winters = rain.map(([w])=>w);
  expect(answers("rain")).toEqual([[Math.max(...winters)], winters.map(w=>w/2), rain.map(([w,s])=>w-s), [10-winters[1]]]);
  expect(rain.every(([w,s])=>w-s>=4)).toBe(true);
  const [[w1,w2],[n1,n2],[e1,e2]]=data("wind");
  expect(e1).toBe(e2);
  expect(n2).toBeLessThan(n1);
  expect(answers("wind")).toEqual([[e2],[w2-w1],[e2+n2],[w2-2,n2+2]]);
  expect(w2-2).toBeGreaterThan(n2+2);
  expect(n2+2).toEqual(e2);
  const temps=data("thermometer");
  const rise=temps.map(([a,b])=>b-a);
  expect(temps.filter(([a,b])=>a>=17 && b<23)).toEqual([temps[2]]);
  expect(answers("thermometer")).toEqual([[Math.min(...temps.map(r=>r[0]))],rise.map(v=>v/2),[],[Math.max(...rise),Math.max(...temps.map(r=>r[1]))]]);
  const [, [clear,missing],[bright,cloudy]]=data("clouds");
  expect(missing).toBeNaN();
  const left=10-bright-cloudy;
  expect(answers("clouds")).toEqual([[clear],[10-clear],[left],[cloudy+left,cloudy+left-(10-clear)]]);
  const [[days,autumn],[winterDays,winter],[,spring]]=data("gauges");
  expect(autumn).toBe(winter);
  const [,,,[a,b]]=answers("gauges");
  expect(days).toBe(2);
  expect(a+b).toBe(autumn);
  expect(a).not.toBe(b);
  expect(answers("gauges").slice(0,3)).toEqual([[winterDays],[winter/5],[winter-spring]]);
  const coasts=data("coasts");
  expect(coasts.filter(([v,r])=>v<16 && r===9)).toEqual([coasts[0]]);
  expect(coasts[0][0]).toBe(coasts[1][0]);
  expect(coasts[0][1]).toBe(coasts[2][1]);
  expect(answers("coasts")).toEqual([[Math.max(...coasts.map(r=>r[0]))],[coasts[0][1]-coasts[1][1]],[],[coasts[2][1]]]);
  const seasons=data("seasons");
  expect(seasons.filter(([x,y])=>x>y)).toEqual([seasons[2]]);
  expect(seasons.filter(([x,y])=>Math.min(x,y)>15 && Math.abs(x-y)<10)).toEqual([seasons[0]]);
  expect(answers("seasons")).toEqual([[],seasons.map(([x,y])=>Math.abs(x-y)),[],[12-seasons[0].length]]);
  const islands=data("islands");
  const [[hot,cool],[x,y]]=islands;
  expect(x+y).toBe(hot+cool);
  expect(islands.filter(r=>Math.min(...r)>=40)).toEqual([islands[1]]);
  expect(answers("islands")).toEqual([[Math.min(...islands.map(r=>r[0]))],[x+y],[],[40-cool,hot-(40-cool)]]);
  const fog=data("fog");
  expect(fog.filter(([a,b])=>a<b)).toEqual([fog[2]]);
  expect(fog.filter(([a])=>a===8)).toEqual(fog.slice(0,2));
  expect(fog.filter(([a,b])=>a===8 && Math.abs(a-b)===2)).toEqual([fog[1]]);
  expect(answers("fog")).toEqual([[],[],[fog[1][0]-fog[1][1]],[8+3-2]]);
  const snow=data("snow");
  expect(answers("snow")).toEqual([[Math.max(...snow.map(r=>r[0]))],[snow[0][1]-snow[1][1]],[Math.max(...snow.map(r=>r[1]))],[]]);
});
