import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json","utf8"));
const topic = "reading-claims-evidence";
const slug = (key:string) => "evidence-" + key;
const bank: Record<string,{prompt:string;answer:string;why:string}[]> = read("worksheet-answers");
const table = (key:string) => worksheetTable(slug(key))!.rows;
const answer = (key:string, stage:number) => bank[slug(key)][stage-1].answer;
const cases: Record<string,RegExp[]> = {
  library: [/24 קוראים/, /ספרנית.*שונים/, /42.*63.*26/, /יותר כניסות.*אותו מספר/],
  garden: [/שמש ליד הגדר/, /בזכות/, /בצל.*שמש ליד השביל.*10/, /בצל ובשמש.*אותה כמות מים.*אותן שעות/],
  stage: [/יום שני/, /חריג.*למשתתפים/, /גילי ושקד.*רותם.*אחרי המועד/, /רישום.*שני.*אישור.*למופיעים.*רשימת הבמה/],
  bridge: [/אתמול בצהריים/, /להיום.*אתמול/, /דרומי.*הישנה/, /המנהלת.*עד הצהריים.*לברר שוב/],
  survey: [/קיר ציור.*5/, /חברי מועדון הטבע/, /18 מתוך 30.*90/, /רוב המשיבים במועדון.*לכל השכבה/],
  repair: [/8 שקלים/, /עבודת התיקון בחינם.*חלקים בתשלום/, /16.*שני מחזירי אור בלבד/, /עבודה חינם.*חלקים בתשלום.*פעמון.*12/],
  birds: [/בערב בלבד/, /דלת.*נקבה יחידה.*נעולה/, /בבוקר.*7.*בערב לא נראתה/, /לא נערכה תצפית.*אין מידע/],
  museum: [/בסדנה/, /התלהבות.*תחושתו/, /60.*12.*פחות ממחצית/, /לתמר.*ארוך.*חמישית/],
  podcast: [/בעל פה/, /אם יגיע אישור בכתב עד יום רביעי/, /בקשה.*בשני.*ברביעי.*לא התקבל/, /טרם התקבל.*אינו מובטח.*אפשרות/],
  uniform: [/לבן/, /נפסלה.*מועד אחר/, /אין חובה.*המלצה על כחול/, /מומלץ.*לא השתנה.*טרם הוחלט/],
  route: [/בטיילת.*12/, /מרחק.*זמן/, /150.*4/, /בחורשה.*טיילת.*יוסי.*הקצב אישי/],
};

it("publishes only Grade 7 reading cases with the intended one-way Hebrew parent", () => {
  const entries = worksheetEntries().filter(r => r.topic === topic);
  expect(entries.map(r=>r.slug).sort()).toEqual(Object.keys(cases).map(slug).sort());
  for (const r of entries) {
    expect(r.band).toBe("ז");
    expect(r.subjects.sort()).toEqual(["עברית","עברית ואוריינות"]);
    expect(findTeachingSource(r.slug)).toMatchObject({lesson:topic,url:"https://rama.gov.il/tools/mipuy-heb-7"});
  }
});
it("requires the reasoning, four unique questions and a distinct passage and record for each case",()=>{
  const sheets: {slug:string;method:string;stages:{level:string;prompt:string}[]}[]=read("worksheet-index");
  const prompts=new Set(), passages=new Set(), records=new Set();
  for(const [k,expected] of Object.entries(cases)){
    const s=sheets.find(s=>s.slug===slug(k))!;
    passages.add(s.method);
    records.add(JSON.stringify(table(k)));
    expect(s.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[s.slug].map(t=>t.prompt)).toEqual(s.stages.map(t=>t.prompt));
    expected.forEach((pattern,i)=>{
      prompts.add(s.stages[i].prompt);
      expect(answer(k,i+1), k).toMatch(pattern);
      expect(bank[s.slug][i].why.length).toBeGreaterThan(32);
    });
  }
  expect([passages.size,records.size,prompts.size]).toEqual([11,11,44]);
});
it("derives quantity comparisons from the sources instead of treating blanks as zero",()=>{
  const numbers=(k:string,n:number)=>answer(k,n).match(/\d+/g)?.map(Number);
  const lib=table("library");
  expect(numbers("library",1)).toEqual([+lib[1][2]]);
  expect(lib[0][2]).toBe(lib[2][2]);
  expect(numbers("library",3)).toEqual([+lib[0][1],+lib[2][1],+lib[0][2]]);
  const votes=table("survey").map(r=>+r[1]);
  const total=votes.reduce((a,b)=>a+b);
  expect(votes[0]).toBeGreaterThan(total/2);
  expect(numbers("survey",3)).toEqual([votes[0],total,120-total]);
  const repair=table("repair");
  expect(numbers("repair",3)).toEqual([2*Number(repair[2][2])+repair.reduce((a,r)=>a+Number(r[1]),0)]);
  const tour=table("museum").map(r=>Number(r[1]));
  const duration=tour.reduce((a,b)=>a+b);
  expect(numbers("museum",3)).toEqual([duration,tour[0]]);
  expect(duration/tour[0]).toBe(5);
  const [wood,walk]=table("route");
  expect(numbers("route",3)).toEqual([+walk[1]-Number(wood[1]),+wood[2]-Number(walk[2])]);
  expect(table("birds").filter(r=>r[2]==="0").map(r=>r[0])).toEqual(["ערב"]);
  expect(table("birds")[1].slice(1)).toEqual(["—","—"]);
});
it("checks which rows qualify under the stated rules and which records remain pending",()=>{
  const rows=table("stage");
  const admitted=rows.filter(r=>r[2]==="כן" || r[1]==="שני, יש אישור").map(r=>r[0]);
  expect(admitted).toEqual(["גילי","שקד"]);
  expect(table("bridge").find(r=>r[1]==="מנהלת האתר")?.[2]).toBe("דרום עד הצהריים");
  expect(table("podcast").find(r=>r[1]==="אישור בכתב")?.[2]).toBe("טרם התקבל");
  expect(table("uniform").filter(r=>r[2]==="אושרה").map(r=>r[1])).toEqual(["המלצה על כחול"]);
  expect(table("garden").filter(r=>r[1]==="בוקר וערב").map(r=>r[2])).toEqual(["10","10"]);
  const [q,correct]=read("additional-questions")[topic];
  const [a,b]=q.match(/\d+/g).map(Number);
  expect(correct).toContain(String(b-a));
});
