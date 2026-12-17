import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const rows = (name:string) => worksheetTable("bio3-"+name)!.rows;
const cases: Record<string,RegExp[]> = {
  alarm: [/דרור א/,/ב הזהיר.*א התחיל/,/רק ב/,/לא.*שמע רק את ב/],
  crumb: [/שלושה/,/אחד/,/שלושה פירורים נוספים/,/לא.*שלוש הצלחות/],
  shelter: [/כוכב/,/שניים.*אפס/,/ירח באמצע.*לב וכוכב/,/מחסה.*כמה חם/],
  watch: [/בצהריים/,/אין מי שתתריע/,/א בבוקר.*ג בצהריים.*ב בערב/,/שני תורי אכילה/],
  pond: [/שישה/,/הראשונה והשלישית/,/שניים נוספים.*המוביל/,/לבד ממרחק שתיים.*פחות משש/],
  ruler: [/שתיל א/,/אחד.*ארבעה.*שלושה/,/א.*אחד לעומת ארבעה/,/ארבעה.*מעט מים/],
  leaves: [/מגש ב/,/בשניים/,/ארבעה ושלושה לעומת אחד/,/כל העלים החדשים/],
  labels: [/ב וג/,/א וג.*השקיה רגילה/,/האור וגם ההשקיה/,/אור רב.*קטנה מול ב.*צבע/],
  repeat: [/שלישי/,/שלושה.*שני הזוגות/,/בשניים.*באחד.*שווה/,/שניים.*אחד שווה.*אחד לטובת מעט/],
  diary: [/בהתחלה/,/אחד.*ארבעה/,/לא.*ארבעה.*שלושה/,/אחרי השינוי.*עוד זוגות/],
};
it("serves four distinct graded activities with worked keys and a Grade 3 standard on every sheet",()=>{
  const prompts = new Set<string>();
  const entries=worksheetEntries();
  for(const [i,[key,answers]] of Object.entries(cases).entries()){
    const slug="bio3-"+key;
    const matches=entries.filter(r=>r.slug===slug);
    expect(matches).toHaveLength(1);
    const topic=i<5?"animal-group-survival":"plant-growth-evidence";
    const levels=["בסיס","ביניים","יישום","העמקה"];
    expect(matches[0]).toMatchObject({band:"ג",subjects:["ביולוגיה","מדעים"],topic,levels});
    expect(findTeachingSource(slug)).toMatchObject({lesson:topic,printLabel:"NGSS, Grade 3, 3-LS"+(i<5?"2-1":"3-2")});
    expect(rows(key)).toHaveLength(3);
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,answer,why},j)=>{
      expect(prompt.startsWith(levels[j]+" · ")).toBe(true);
      expect(answer).toMatch(answers[j]);
      expect(why.length).toBeGreaterThan(20);
      prompts.add(prompt.split(" · ")[1]);
    });
  }
  expect(prompts.size).toBe(40);
});

it("checks the warning chain, food transport, protection, lookout and equal-distance comparison",()=>{
  expect(rows("alarm").map(r=>r[1])).toEqual(["ראה נץ","שמע את א","שמע את ב"]);
  expect(rows("alarm").map(r=>r[2])).toEqual(["לדרור ב","לדרור ג","לאף אחד"]);
  const hits=rows("crumb").map(r=>Number(r[2]));
  expect([4-hits[1],hits[1]-hits[0],hits[2]-hits[1]]).toEqual([1,3,0]);
  const middle=rows("shelter").map(r=>r[1]);
  expect(middle).toEqual(["לב","כוכב","לב"]);
  expect(new Set([...middle.slice(0,2),"ירח"]).size).toBe(3);
  expect(rows("watch").map(r=>r[1])).toEqual(["א","אין","ב וג"]);
  const far=rows("pond").filter(r=>r[1]==="5");
  expect(far.map(r=>r[0])).toEqual(["לבד","בלהקה"]);
  expect(+far[1][2]-Number(far[0][2])).toBe(2);
  expect(rows("pond").find(r=>r[1]==="2")?.[2]).toBe("6");
});

it("recalculates height changes, leaf counts, controls and exceptions from the tables",()=>{
  const delta=([,a,b]:string[])=>Number(b)-Number(a);
  expect(rows("ruler").map(delta)).toEqual([1,4,3]);
  expect(rows("ruler").map(r=>+r[2])).toEqual([9,8,7]);
  expect(rows("leaves").map(r=>5-Number(r[2]))).toEqual([1,4,2]);
  const plants=rows("labels");
  expect(plants.filter(r=>r[2]==="רגילה").map(r=>r[0])).toEqual(["א","ג"]);
  expect(plants.filter(r=>r[1]==="מועט").map(r=>r[0])).toEqual(["ב","ג"]);
  expect(rows("repeat").map(delta)).toEqual([-3,-3,0]);
  const diary=rows("diary");
  expect(diary.map(delta)).toEqual([0,3,3]);
  expect([1,2].map(i=>[1,2].map(j=>+diary[i][j]-Number(diary[i-1][j])))).toEqual([[1,4],[4,4]]);
});

it("links only populated biology grades and retains the exact third-grade union",()=>{
  const pages=gradeSubjectPages().filter(p=>p.subject.slug==="biology");
  expect(pages.map(p=>p.grade.slug)).toEqual(["3","4","5","6","7","8","9","10","11","12"]);
  const sheets=gradeSubjectSheets("ג","ביולוגיה");
  expect(new Set(sheets.map(w=>w.slug)).size).toBe(14);
  expect(sheets.every(w=>w.levels.length===4)).toBe(true);
});
