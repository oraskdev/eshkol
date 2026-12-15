import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "critical-headlines-grade-nine";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "headline-" + k;
const rows = (k: string) => worksheetTable(slug(k))!.rows;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;
const numbers = (k: string, i = 3) => answer(k, i).match(/\d+(?:\.\d+)?/g)?.map(Number);
const total = (a: number[]) => a.reduce((x,y) => x+y, 0);
const column = (k: string, i: number) => rows(k).map(r => Number(r[i]));

// Check the substance of each model answer separately from the table calculations.
const rubric: Record<string, RegExp[]> = {
  ballot: [/36.*נגד/, /תומכים.*בלי לדרוש/, /60.*45.*רוב בקרב המצביעים/, /רוב המצביעים.*שלושים.*אינה ידועה/],
  shade: [/בשתי.*28/, /סיבה.*סדר זמנים/, /4.*3.*מעלה אחת.*עננים/, /מוצלים וחשופים.*בו בזמן/],
  quote: [/בטיחות.*חמישי/, /אם.*בתנאי ש.*נוכל/, /הציוד.*טרם נמצא סדרן/, /אפשרית.*לא תהפוך.*להבטחה/],
  repairs: [/קול העיר.*08:10/, /בנפרד/, /סביבנו.*חדשות הנהר.*קול העיר.*תושב.*אחת/, /אפשרית.*אישור.*שתיקה אינה הכחשה/],
  library: [/סיפורת.*20/, /כלל ההשאלות/, /150.*165.*15.*10/, /קומיקס הוכפלו.*כלל.*בעשרה/],
  access: [/א.*בתשע.*שלישי/, /להירשם.*מקום בפועל/, /ב׳ וג׳.*א׳ איחרה.*ד׳.*אחרי/, /אישור במועד.*א׳ וב׳/],
  review: [/כתומה.*8/, /משתלמת.*מחיר למחברת.*לדף/, /15.*14.*20.*ירוקה/, /מימן.*כתומה.*ירוקה.*מדד/],
  storm: [/בשמונה.*משתים עשרה/, /עדכון החדש.*מגבילה/, /בתשע אסור.*עשרה מותר.*באחת אסור.*בשלוש מותר/, /חלק מהיום.*שתי הודעות/],
  pronoun: [/מפיקה.*מנהלת האולם/, /במאית.*מפיקה.*נקבה יחידה/, /במאית ביקשה.*טרם התקבלה החלטה/, /במאית ביקשה.*מפיקה ביררה.*פתוחה/],
  quiet: [/א מעדיף.*לבד/, /כולם.*דוגמה אחת/, /ב מעדיף.*בזוג.*בכתב/, /לבד.*זוג.*משימה.*אינן מגלות/],
};

it("limits these sources and printables to Grade 9 Hebrew literacy and the Hebrew parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ט");
    expect([...item.subjects].sort()).toEqual(["עברית","עברית ואוריינות"]);
    expect(findTeachingSource(item.slug)).toMatchObject({ lesson: topic, url: "https://rama.gov.il/assessments/tnufa-lang-9-2026-heb" });
  }
});

it("pairs 40 distinct graded tasks with worked answers and ten separate source records", () => {
  const sheets: { slug:string; method:string; stages:{level:string; prompt:string}[] }[] = read("worksheet-index");
  const passages = new Set(), tables = new Set(), prompts = new Set();
  for (const [k, tests] of Object.entries(rubric)) {
    const item = sheets.find(s => s.slug === slug(k))!;
    passages.add(item.method);
    tables.add(JSON.stringify(rows(k)));
    expect(item.stages.map(s => s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[item.slug].map(s => s.prompt)).toEqual(item.stages.map(s => s.prompt));
    tests.forEach((criterion,i) => {
      prompts.add(item.stages[i].prompt);
      expect(answer(k,i+1), k).toMatch(criterion);
      expect(bank[item.slug][i].why.length).toBeGreaterThan(32);
    });
  }
  expect([passages.size,tables.size,prompts.size]).toEqual([10,10,40]);
});

it("recomputes both voting shares, cooling, loan growth and unit prices", () => {
  const [yes,no] = column("ballot",1);
  const all = total(column("ballot",1));
  expect(numbers("ballot")).toEqual([yes,yes+no,100*yes/(yes+no),all,100*yes/all]);
  const drops = rows("shade").map(r => +r[1] - Number(r[2]));
  expect(numbers("shade")).toEqual(drops);
  expect(drops[0]-drops[1]).toBe(1);
  const a = total(column("library",1)), b = total(column("library",2));
  expect(numbers("library")).toEqual([a,b,b-a,100*(b-a)/a]);
  expect(+rows("library")[0][2]).toBe(2*Number(rows("library")[0][1]));
  const prices = column("review",2);
  expect(numbers("review",1)).toEqual([Math.min(...prices)]);
  expect(numbers("review")).toEqual(prices.map((p,i) => 100*p/column("review",1)[i]));
});

it("resolves admissions, changing instructions and sources in the order supplied", () => {
  const admitted = (late:boolean) => rows("access")
    .filter(r => !late || r[2]!=="יום שלישי")
    .sort((a,b) => a[1].localeCompare(b[1])).slice(0,2).map(r=>r[0]);
  expect(admitted(true)).toEqual(["ב","ג"]);
  expect(admitted(false)).toEqual(["א","ב"]);
  const decisions = [9,11,13,15].map(hour => rows("storm").filter(r => {
    const [start,end]=r[1].match(/\d+(?=:)/g)!.map(Number);
    return start<=hour && hour<end;
  }).at(-1)?.[2]);
  expect(decisions).toEqual(["אין יציאה","מותר לצאת","אין יציאה","מותר לצאת"]);
  const reports=rows("repairs");
  expect(reports.map(r=>r[2])).toEqual(["הודעת תושב",reports[0][0],reports[1][0]]);
  expect(rows("quote").find(r=>r[2]==="טרם נמצא")?.[0]).toBe("סדרן");
  expect(rows("pronoun").find(r=>r[2]==="מבקשת דחייה")?.[0]).toBe("במאית");
  expect(rows("quiet").find(r=>r[1]==="בזוג")?.[0]).toBe("ב");
  expect(read("additional-questions")[topic][1]).toContain("רוב המשפחות שהתראיינו בדוכן");
});
