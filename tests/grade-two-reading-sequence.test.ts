import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "reading-sequence-grade-two";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "sequence-" + k;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;

const rubric: Record<string, [string, ...RegExp[]]> = {
  "puppet-show": ["הזמן לא השתנה", /ראשון.*שלישי/, /חצר לאולם.*כרית/, /אולם ביום שלישי בהפסקה הגדולה/, /יום ההצגה ושעת המפגש/],
  "silent-bell": ["משכה בקצה הבד", /בד רכה.*צלצול/, /הכניס בד.*לא שמעה.*משכה/, /צלצול.*הסתובבו/, /לא.*הבד.*תקין/],
  "lunch-bags": ["בלי לבדק את הסדר", /לעומר.*אפרסק/, /התהפך.*החזיר/, /שמש.*כריכים/, /לא בטוח.*למעלה.*למטה/],
  "garden-shifts": ["השקיתי את הבצל", /נענע.*בצל/, /לפניה.*קראה.*השקתה/, /השקיתי את הנענע.*הבצל/, /בצל.*פעמיים.*נענע לא/],
  "folding-map": ["כל עוד הדף סגור", /עץ.*באר/, /קיפול.*כתיבת כותרת.*פתיחה.*ציור שביל/, /בפנים.*הסתיר/, /כותרת מבחוץ/],
  "station-meeting": ["באותו זמן", /מאי.*אבא.*דן.*אמא/, /באותו זמן.*אחד.*שניים/, /מספר רציף/, /בתשע.*שעון.*רציף/],
  "blue-window": ["באותו פנס", /קרטון.*כחול שקוף/, /הסירה.*מכחול ללבן.*אותו פנס/, /לבן מאותו פנס/, /שוב כתם כחול/],
  "library-cart": ["בסוף היום", /תיבה.*ספרנית/, /תיבה, עגלה, מדף/, /תיקונים.*קרוע/, /לא.*שלם.*עגלה/],
  "torn-comic": ["אני אפתח לך", /בועת דיבור.*אני אפתח לך/, /סגור ונפתח.*גדר.*פה/, /אני אפתח לך.*ידית/, /לא בטוח.*איננו רואים/],
  "name-list": ["אחרי ההצבעה", /ניב.*ירדן כתבה/, /ההצבעה קדמה.*אחרי/, /^הקול שלנו בחצר/, /לא ידוע.*לתוספת של ניב.*יותר קולות/],
};

it("limits these sources and printitles to Grade 2 Hebrew reading and its Hebrew parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ב");
    expect([...item.subjects].sort()).toEqual(["עברית","עברית וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({ lesson: topic, url: "https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study/national-curriculum-in-england-english-programmes-of-study" });
  }
});

it("pairs 40 distinct graded tasks with worked answers and ten vowel-pointed texts", () => {
  const sheets: { slug:string; title:string; method:string; stages:{level:string; prompt:string}[] }[] = read("worksheet-index");
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [k, [clue, ...tests]] of Object.entries(rubric)) {
    const item = sheets.find(s => s.slug === slug(k))!;
    passages.add(item.method);
    titles.add(item.title);
    expect(item.method.normalize("NFD").replace(/[\u0591-\u05bd\u05bf-\u05c7]/gu, ""), k).toContain(clue);
    expect(item.method.split(/\s+/).length).toBeGreaterThan(40);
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
