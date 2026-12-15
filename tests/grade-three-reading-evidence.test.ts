import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "reading-evidence-grade-three";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");

// Two separate clues in the passage and the expected evidence for each of the four tasks.
const rubric: Record<string, [string, string, RegExp, RegExp, RegExp, RegExp]> = {
  "small-stage": ["שרה בקול צלול", "רק נועם", /הצמידה.*לפניה/, /מעט אנשים/, /חשש.*ריק.*לחשה/, /קבוצה קטנה/],
  "lost-label": ["שירה שתלה נענע", "סרט צהוב רטוב", /כוכב.*דופן/, /שני העציצים כחולים/, /נענע.*סרט צהוב.*ידית/, /סימנים.*השני/],
  "quiet-map": ["אוזן ירוקה", "נבחרת המחניים", /מקום שקט/, /השנייה.*נבחרת/, /עץ התות.*שני.*ראשונה/, /אין מספיק.*בהפסקות שונות/],
  "spare-page": ["הושיט לה עיפרון", "תגובה נוספת", /עמוד ריק/, /עיפרון/, /יונתן הופתע.*ליבי ניחשה/, /שיחה בין קוראים/],
  "two-posters": ["רק רוצה להסתכל", "משחק שלם אחד", /ספרייה.*רביעי.*ארבע/, /יעבור.*אחר/, /להסתכל.*לא למסור/, /לבדוק בבית.*חלקים/],
  "faded-path": ["בלילה ירד גשם", "האבנים נשארו יבשות", /מתחת לגגון/, /פחות ברורים.*פס לבן חלש/, /גשם.*גגון.*נשמרו/, /יבש.*דהויים/],
  "door-sign": ["רואה אותו מצוין", "רק ילד אחד", /חץ.*ימינה/, /גבהים שונים.*מעיל/, /נמוך ופנוי.*רק ילד אחד/, /טרם ביקרו.*יפנו/],
  "sound-jar": ["שלושה חרוזי עץ", "בבד רך", /מטבעות.*שלושה חרוזי עץ/, /אותה קופסה.*חרוזים.*בד/, /חלש.*פחות ברורות/, /יסיר.*עדינות.*אותם חרוזים/],
  "twin-letters": ["מסך קטן", "מגרש הספורט תפוס", /מגרש הספורט תפוס/, /רחב.*משבצות/, /אותו משטח.*הצגות.*קלאס/, /המגרש תפוס.*בשאר הימים.*מסך/],
  "last-bus": ["ידה הייתה חבושה", "הגה מקרטון", /נטע חילקה.*נטע קיבלה/, /מסלול.*אוטובוס.*לחוף/, /לשתף.*חבושה.*הגה/, /עידו והדובים.*נטע.*נהגת/],
};

it("assigns the ten texts only to Grade 3 reading and its Hebrew parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(k => "evidence-"+k).sort());
  for (const item of entries) {
    expect(item.band).toBe("ג");
    expect([...item.subjects].sort()).toEqual(["עברית","עברית וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"DfE · Reading · Years 3–4"});
  }
});

it("grounds each stage in two-paragraph passages with distinct prompts and answer explanations", () => {
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [suffix,[first,second,...checks]] of Object.entries(rubric)) {
    const row = sheets.find(x => x.slug === "evidence-"+suffix)!;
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
