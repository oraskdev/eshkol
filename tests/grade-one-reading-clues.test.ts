import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "reading-clues-grade-one";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "reading-" + k;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;

const rubric: Record<string, [string, ...RegExp[]]> = {
  "red-thread": ["לב אדם", /ספסל/, /יואב כוכב ולגל לב/, /לגל.*לב אדום/, /לא.*לשני הילדים/],
  "rain-clock": ["התפוף פסק", /ציפור/, /שתיים.*אחת/, /טיפות.*פח/, /להחזיר את הפח/],
  "sand-trail": ["הצפור עפה", /ציפור.*קטנה/, /סלע.*ים/, /גל.*מחק/, /לא כתוב.*עפה/],
  "bread-note": ["תפוחים", /לחם וחלב/, /מיה.*מקרר.*סבא.*פתק/, /חלב.*לחם ותפוחים/, /^חלב ותפוחים/],
  "seed-window": ["אולי מחר", /רק אדמה/, /שני.*ירוק.*רביעי.*שני עלים/, /רביעי.*עלים/, /לא.*אולי/],
  "spare-chair": ["אדם זז", /בדלת.*תיק/, /אדם קרא לתמר/, /לפנות לתמר מקום/, /להושיט.*כדור/],
  "boat-bridge": ["הדגל של הסירה נתקע", /קוביות/, /הסיר.*החזיר/, /הסירה עברה בקלות/, /להגביה.*דגל/],
  "tap-code": ["טל הרים את הדב", /טל.*בובות.*יעל.*תוף/, /אחת לדוב ושתי נקודות לארנב/, /דוב במקום ארנב/, /פעם אחת/],
  "page-leaf": ["בסוף עמוד חמש", /צהוב בגינה/, /הפיל ניצח.*לי סגרה/, /שש.*חמש/, /פס נייר.*מקום/],
  "two-baskets": ["בסל ירק היו תמרים", /אגסים/, /דן.*אגסים.*תמרים לעוגה/, /לבן.*ירוק.*סבתא/, /תמרים לסבתא.*אגסים לדן/],
};

it("limits these sources and printitles to Grade 1 Hebrew reading and its Hebrew parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("א");
    expect([...item.subjects].sort()).toEqual(["עברית","עברית וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({ lesson: topic, url: "https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study/national-curriculum-in-england-english-programmes-of-study" });
  }
});

it("pairs 40 distinct graded tasks with worked answers and ten vowel-pointed stories", () => {
  const sheets: { slug:string; title:string; method:string; stages:{level:string; prompt:string}[] }[] = read("worksheet-index");
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [k, [clue, ...tests]] of Object.entries(rubric)) {
    const item = sheets.find(s => s.slug === slug(k))!;
    passages.add(item.method);
    titles.add(item.title);
    expect(item.method.normalize("NFD").replace(/[\u0591-\u05bd\u05bf-\u05c7]/gu, ""), k).toContain(clue);
    expect(item.method.split(/\s+/).length).toBeGreaterThan(24);
    for (const text of [item.title, item.method, ...item.stages.map(s => s.prompt)]) {
      expect(text).toMatch(/[\u05B0-\u05BB]/u);
    }
    expect(tests).toHaveLength(4);
    expect(item.stages.map(s => s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[item.slug].map(s => s.prompt)).toEqual(item.stages.map(s => s.prompt));
    tests.forEach((criterion,i) => {
      prompts.add(item.stages[i].prompt);
      expect(answer(k,i+1), k).toMatch(criterion);
      expect(bank[item.slug][i].why.length).toBeGreaterThan(32);
    });
  }
  expect([passages.size,titles.size,prompts.size]).toEqual([10,10,40]);
});
