import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "argument-writing-grade-six";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");

// Two separate clues in the passage and the expected evidence for each of the four tasks.
const rubric: Record<string, [string, string, RegExp, RegExp, RegExp, RegExp]> = {
  "shade": ["שנים עשר ילדים","בזמן משחק הגמר",/שולחנות.*משחק/,/כל הפסקה.*רק.*הגמר/,/שולחנות.*שנים עשר.*להזיזם/,/מושב מוצל.*בימים רגילים/],
  "library-hours": ["ברבע לשמונה","שלוש פניות של אותו קורא",/רבע לשמונה.*שתיים ורבע/,/4 קוראים/,/רבע לשמונה.*שבע וחצי.*הצלצול/,/שבוע בבוקר.*שבוע בצהריים.*קוראים שונים/],
  "quiet-map": ["בלי לעצור","ליד המזרקה",/המזרקה/,/ללכת.*להשוות מסלולים/,/מפות.*להשאלה.*הקלטה/,/סיון.*לשמוע.*חזותי/],
  "orchard": ["36 קלמנטינות","כולל חברי הוועדה",/24 ילדים/,/לא.*שתיים.*אחת/,/תחילה.*לכל ילד.*העודף/,/נוגה.*18.*24/],
  "audio-archive": ["העבודה של אמא","משמעות דבריה",/ים.*עבודה/,/מרגשת.*תיקון/,/המספרת.*ים.*עבודתה/,/למספרת.*מאזין.*עברה/],
  "duet": ["כולל הכנה ופינוי","חמש עשרה שניות",/הצבת.*פינוים/,/10 שניות/,/דואט.*15.*5 שניות/,/חזרות מלאות.*הצבה ופינוי.*ארבע דקות/],
  "pond": ["שש נחיתות","אותה ציפור",/עשר.*שלושים/,/בבוקר 6.*4 נחיתות/,/בבוקר.*לעשר דקות.*אולי/,/לא.*ציפור אחת.*שוב/],
  "book-ending": ["סרט ירוק","בלי לגלות",/צלצול.*סרט/,/ימשוך.*תחשוף/,/הקונצרט.*הצלצול/,/סרט ירוק.*למה שייך/],
  "notebook": ["מידות שונות","בטיוטה שלו",/המידות אושרה/,/מניסיון.*לשינוי/,/החלטה.*כל אחד.*טיוטה.*למד/,/מחליפה.*הישן לחדש/],
  "market": ["150 שקלים","הנחה של 20",/גלויות.*30/,/סימניות.*90.*גלויות.*75/,/סימניות.*15 שקלים/,/גלויות.*95.*5 יותר/],
  "photo-credit": ["ללחוץ","הפכה את התצלום",/עידו הפעיל.*אלה הפכה/,/רצף הפעולות.*תרומות/,/עידו צילם.*אלה גילתה.*הפכה/,/שניהם הפעילו.*העריכה/],
};

it("assigns the eleven texts only to Grade 6 expression and reading", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(k => "argue-"+k).sort());
  for (const item of entries) {
    expect(item.band).toBe("ו");
    expect([...item.subjects].sort()).toEqual(["הבעה וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"DfE · Literacy · Years 5–6"});
  }
});

it("grounds each stage in two-paragraph passages with distinct prompts and answer explanations", () => {
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [suffix,[first,second,...checks]] of Object.entries(rubric)) {
    const row = sheets.find(x => x.slug === "argue-"+suffix)!;
    const paragraphs = row.method.split("\n");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0],suffix).toContain(first);
    expect(paragraphs[1],suffix).toContain(second);
    expect(row.method.split(/\s+/).length).toBeGreaterThan(50);
    expect(row.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[row.slug].map(t=>t.prompt)).toEqual(row.stages.map(s=>s.prompt));
    passages.add(row.method);
    titles.add(row.title);
    checks.forEach((criterion,i)=>{
      const task = bank[row.slug][i];
      expect(task.answer,task.prompt).toMatch(criterion);
      expect(task.why.length).toBeGreaterThan(32);
      prompts.add(task.prompt);
    });
  }
  expect([passages.size,titles.size,prompts.size]).toEqual([11,11,44]);
});

it("recomputes distributions, distinct readers, timed trials, rates and net proceeds", () => {
  const result = (key:string, i:number) =>
    (bank["argue-"+key][i].answer.match(/[0-9]+/g) ?? []).map(Number);
  expect(result("library-hours",1)).toEqual([6-3+1]);
  const members=6, pupils=30, others=pupils-members;
  expect(result("orchard",0)).toEqual([others]);
  expect((36-2*members)/others).toBe(1);
  expect(1+(36-pupils)/members).toBe(2);
  expect(result("orchard",3)).toEqual([30-2*members,others]);
  const total = 30 + 3*60 + 20 + 20;
  expect(result("duet",1)).toEqual([total-4*60]);
  expect(result("duet",2)).toEqual([15,4*60-(total-15)]);
  expect(result("pond",1)).toEqual([6,12/(30/10)]);
  const bookmarks=120-30, cards=150-75;
  expect(result("market",0)).toEqual([150-120]);
  expect(result("market",1)).toEqual([bookmarks,cards]);
  expect(result("market",2)).toEqual([bookmarks-cards]);
  expect(result("market",3)).toEqual([cards+20,cards+20-bookmarks]);
});

it("keeps the teaser spoiler-free and distinguishes the narrator's wish from the move", () => {
  expect(bank["argue-book-ending"][2].answer).not.toMatch(/עפיפון|אחיה/);
  expect(bank["argue-audio-archive"][2].answer).toMatch(/חלמה.*ים.*אך.*עבודתה של האם/);
});
