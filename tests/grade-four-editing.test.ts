import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "editing-for-readers-grade-four";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");

// Two separate clues in the passage and the expected evidence for each of the four tasks.
const rubric: Record<string, [string, string, RegExp, RegExp, RegExp, RegExp]> = {
  "radio": ["בחדר המוזיקה", "נקליט בספרייה", /בספרייה/, /רביעי.*הגדולה.*חמישי.*כיתות/, /רביעי.*הגדולה.*ספרייה.*כרטיס/, /רק.*מגישים.*שואלי.*קהל.*חמישי/],
  "seed-library": ["שם הצמח ואת התאריך", "ותרצו לחלוק", /שם הצמח.*תאריך/, /מחזירים ספר.*מעטפה/, /רוצים.*סגורה.*שם הצמח/, /אין חובה.*ותרצו.*אין מועד/],
  "lost-scarf": ["ירח כסוף", "מה רקום בקצה", /ספסל.*אולם.*מזכירות/, /ירח.*לתאר/, /סגול.*ספסל.*מזכירות.*ראשונה/, /מה רקום.*תיאור.*בלי/],
  "quiet-hours": ["עד סוף השנה", "בשבוע הבא ננסה", /תופים.*פינת הקריאה/, /סוף השנה.*שבוע הבא/, /בשבוע הבא.*שנייה.*חדר המוזיקה/, /קוראים.*שקט.*מתופפים.*זמן האימון/],
  "two-entrances": ["משמאל לברזייה", "מימין לבניין", /ספרייה/, /ברזייה.*ספרייה.*אותה דלת/, /מעבר המקורה.*מימין.*ספרייה.*דלת/, /רחוב.*מימין.*בכל שער/],
  "photo-caption": ["אביב 2018", "בשנת 2021 הדפסנו", /ארבעה ילדים.*עץ/, /נטיעה.*2018.*2021.*עותק/, /אביב 2018.*נטעו.*ארבעה.*גדר/, /לא נרשם.*יומן.*אביב.*גדר/],
  "demo-order": ["כשהדבק יבש", "קרטון חלקה", /חור.*סרט/, /לבסוף/, /הדביקו.*יבש.*נקבו.*השחילו/, /לא ידוע.*דקה.*יבש/],
  "book-poll": ["18 התלמידים", "שמונה בחרו בסיפור בלשי", /18.*ספרייה.*יום שני/, /שמונה.*משישה.*מארבעה.*מתשעה/, /בלשי.*הכי הרבה.*מבקרי הספרייה/, /12.*מסע.*16/],
  "tiny-theatre": ["שביל של טיפות", "בחמש אחר הצהריים", /מפרשית.*בבוקר התחרות/, /שחקנים.*סיום.*קהל.*לגלות/, /טיפות על הרציף.*שלישי.*חמש.*קטן.*לאן/, /תיקון.*לאן.*טיפות/],
  "water-station": ["שמונה ילדים", "שתי כיתות לטיול", /בראשון שמונה.*יום שני שני/, /שתי כיתות.*טיול.*אולי/, /שני.*ספרייה.*שני ילדים.*שמונה/, /שתי העמדות.*ראשונה.*כל הכיתות/],
};

it("assigns the ten texts only to Grade 4 expression and reading", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(k => "edit-"+k).sort());
  for (const item of entries) {
    expect(item.band).toBe("ד");
    expect([...item.subjects].sort()).toEqual(["הבעה וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"DfE · Literacy · Years 3–4"});
  }
});

it("grounds each stage in two-paragraph passages with distinct prompts and answer explanations", () => {
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [suffix,[first,second,...checks]] of Object.entries(rubric)) {
    const row = sheets.find(x => x.slug === "edit-"+suffix)!;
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
  expect([passages.size,titles.size,prompts.size]).toEqual([10,10,40]);
});

it("keeps the hidden clue private in the notice and checks the poll against the class size", () => {
  expect(bank["edit-lost-scarf"][2].answer).not.toMatch(/ירח|כסוף/);
  expect(bank["edit-tiny-theatre"][2].answer).not.toMatch(/אחות|תיקון|קרוע/);
  const votes = [8,6,4];
  const respondents = votes.reduce((sum, n) => sum+n,0);
  expect(Math.max(...votes)).toBeLessThan(respondents/2);
  const remaining = 30 - respondents;
  expect(bank["edit-book-poll"][3].answer).toContain(String(remaining));
  expect(bank["edit-book-poll"][3].answer).toContain(String(votes[2]+remaining));
});
