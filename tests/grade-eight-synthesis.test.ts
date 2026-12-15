import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "merging-sources-grade-eight";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "synthesis-" + k;
const rows = (k: string) => worksheetTable(slug(k))!.rows;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;
const numbers = (k: string, i = 3) => answer(k, i).match(/\d+(?:\.\d+)?/g)?.map(Number);
const total = (a: number[]) => a.reduce((x,y) => x+y, 0);
const column = (k: string, i: number) => rows(k).map(r => Number(r[i]));

// Each rubric checks attribution, the link between sources and the scope of the conclusion.
const rubric: Record<string, RegExp[]> = {
  crossing: [/ועד.*הישנה.*עירייה.*כלל/, /מיום פתיחת/, /בכל.*80.*80.*45/, /הוועד.*העירייה.*אין לדעת מי/],
  archive: [/יומן.*מאי 1986/, /ויתור.*למרות|ויתור.*בכל זאת/, /הזמנה.*1985.*אינה מוכיחה.*נכחה/, /עדות.*1985.*בחצר.*כרטיס.*1986.*באולם/],
  canteen: [/השנייה.*4/, /שלא הצביעו.*נכללים/, /שני שלישים.*אינה מוכחת/, /המועצה.*מצביעים.*לא הצביעו.*אינה ברורה/],
  rehearsal: [/רבע שעה/, /שירה בלבד.*הצוות.*קודם/, /א משעה.*ב משעה.*ג משעה/, /הצעה ב.*הצעה א.*מוקדם.*הצעה ג.*המקהלה/],
  shore: [/דרום קודם ודרום השבוע/, /קבוע.*השתנה/, /ירד.*עלה/, /המתנדבת.*הצוות.*אין.*נפרדת/],
  captions: [/גלים/, /תזמון.*נראות/, /זריחה.*חלון.*תזמון.*גלים.*תצוגה.*תזמון/, /הוכנו.*רק בזריחה.*תצוגה.*לדיבור/],
  seeds: [/שלישי/, /התחלה.*גבול.*מצטברת/, /אין מנצחת/, /מוקדם.*ארז.*ברוש.*לא נערכה/],
  translation: [/עלון/, /ייתכן.*אפשרות.*ודאית/, /המתכננת.*עלון.*לאתר.*אחד/, /הציעה.*קילומטר.*פרוטוקול.*טרם/],
  water: [/צוות.*מנהלת.*קבועה/, /לא יותר.*בדיוק/, /חריגה/, /פחות ממאה.*מנהלת.*לא הגיע/],
  bus: [/פארק.*8/, /תצפית.*הכתבת.*תחנה/, /ממוצע התחנות.*לתצפית/, /הכתבת.*הנציג.*בפארק.*רוב התצפיות/],
};

it("limits these sources and printables to Grade 8 Hebrew literacy and the Hebrew parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ח");
    expect([...item.subjects].sort()).toEqual(["עברית","עברית ואוריינות"]);
    expect(findTeachingSource(item.slug)).toMatchObject({ lesson: topic, url: "https://rama.gov.il/tools/tnufa-heb-reading-8" });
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

it("checks individual counts, totals and the two electorate denominators", () => {
  const [first,,last] = column("crossing",1);
  expect(rows("crossing").map(r => +r[1]+Number(r[2]))).toEqual([first,first,first]);
  expect(numbers("crossing")).toEqual([first,first,last]);
  const [soup,other,absent] = rows("canteen").map(r => +r[1]+Number(r[2]));
  const voters = soup + other;
  expect(soup*3).toBe(voters*2);
  expect(soup*2).toBeLessThan(voters+absent);
  expect(numbers("canteen")).toEqual([soup,voters,soup,voters+absent]);
  expect(numbers("canteen",4)).toEqual([absent]);
  expect(numbers("canteen",1)).toEqual([+rows("canteen")[0][2]-Number(rows("canteen")[0][1])]);
  expect(numbers("seeds")).toEqual(column("seeds",2).map(n => 20-n));
  expect(Math.min(...column("seeds",1))).toBe(+rows("seeds")[0][1]);
  expect(Math.max(...column("seeds",2))).toBe(+rows("seeds")[1][2]);
});

it("normalizes shore lengths, consumption targets and waiting times", () => {
  const south = rows("shore").filter(r => r[0].startsWith("דרום"));
  expect(numbers("shore")).toEqual([...south.map(r => 100*Number(r[2])/Number(r[1])), ...south.map(r => +r[2])]);
  const before = total(column("water",1)), after = total(column("water",2));
  const target = before*3/4;
  expect(numbers("water")).toEqual([before,after,target,after-target]);
  expect(Math.max(before,after)).toBeLessThan(100);
  const waits = column("bus",2), counts = column("bus",1);
  const minutes = total(waits.map((w,i) => w*counts[i]));
  expect(numbers("bus")).toEqual([total(waits)/waits.length,minutes,total(counts),minutes/total(counts)]);
});

it("resolves both time windows and distinguishes missing confirmation from a negative result", () => {
  const minutes = (s:string) => Number(s.slice(0,2))*60+Number(s.slice(3));
  const options = rows("rehearsal").map(([name,open,close]) => {
    const begin = Math.max(16*60, minutes(open)+15);
    return { name, begin, end:begin+30, limit:Math.min(17*60,minutes(close)) };
  });
  expect(options.filter(o => o.end <= o.limit).map(o => o.name)).toEqual(["ב"]);
  expect(answer("rehearsal",3).match(/\d\d:\d\d/g)?.map(minutes)).toEqual(options.flatMap(o => [o.begin,o.end]));
  expect(rows("captions").filter(r => r[1]==="כן" && r[2]==="תקינה").map(r => r[0])).toEqual(["זריחה"]);
  expect(rows("translation")[1][1]).toBe("העלון");
  expect(rows("translation")[2][2]).toContain("אין החלטה");
  expect(rows("archive").map(r => Number(r[1].split(" ")[1]))).toEqual([1985,1986,1986]);
  const [question, correct] = read("additional-questions")[topic];
  const [available, sold] = question.match(/\d+/g).map(Number);
  expect(available-sold).toBe(0);
  expect(correct).toContain("מספר הנוכחים אינו ידוע");
});
