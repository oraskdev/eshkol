import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("chem3-" + id)!.rows;
const answers = {
  locker: [/טבעת הברזל/, /לטבעת וללוחית/, /ללוחית העץ/, /מעל 20 גרם.*הלוחית/],
  harbour: [/העוגן/, /עשרה גרמים/, /לא.*העוגן שקע.*הרפסודה.*צפה/, /לא.*באותו מכל/],
  thermometer: [/בקבוק ב/, /שלוש מעלות/, /בשבע.*בשלוש.*א התחמם יותר/, /לא.*21.*א התחמם וג התקרר/],
  containers: [/האות ל/, /ל היא הקובייה.*מוצק/, /כ הוא אוויר.*גז.*מ הם מים.*נוזל/, /כ ומ.*קו של פני המים/],
  rice: [/הגרגר המסומן/, /רחבות יותר/, /לא.*הערמה השתנתה.*הגרגר נשמרה/, /חרוז.*הערמה לפני.*ואחריה/],
  tilt: [/הפוך/, /החצי העליון/, /מים למטה ואוויר למעלה.*חוצה/, /ההפוך.*למעלה הרחק מהפקק/],
};

it("links six graded investigations to Grade 3 chemistry and both TEKS sources", () => {
  const sheets = gradeSubjectSheets("ג","כימיה",worksheetEntries());
  const levels = ["בסיס","ביניים","יישום","העמקה"];
  const grades = gradeSubjectPages().filter(p => p.subject.slug === "chemistry").map(p => p.grade.slug);
  for (const grade of ["3","7","8","9","10","11","12"]) expect(grades).toContain(grade);
  for (const level of levels)
    expect(new Set(sheets.filter(w => w.levels.includes(level)).map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  const prompts = new Set<string>();
  for (const [key, checks] of Object.entries(answers)) {
    const slug = "chem3-" + key;
    const topic = ["locker","harbour","thermometer"].includes(key) ? "material-property-clues" : "shapes-of-matter";
    expect(sheets.filter(w => w.slug === slug)).toMatchObject([{band:"ג",subjects:["כימיה","מדעים"],topic,levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson:topic,issuer:"Texas Education Agency"});
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,answer,why}, i) => {
      expect(prompt.startsWith(levels[i] + " · ")).toBe(true);
      prompts.add(prompt.split(" · ")[1]);
      expect(answer).toMatch(checks[i]);
      expect(why.length).toBeGreaterThan(20);
    });
  }
  expect(prompts.size).toBe(24);
});

it("checks the mass clues, flotation counterexample and temperature changes from the data", () => {
  const samples = rows("locker");
  expect(samples.filter(r => +r[1] === 16).map(r => r[0])).toEqual(["טבעת ברזל","לוחית עץ"]);
  expect(samples.filter(r => +r[1] === 16 && r[2] === "לא").map(r => r[0])).toEqual(["לוחית עץ"]);
  expect(samples.filter(r => +r[1] > 20).map(r => r[0])).toEqual(["קוביית עץ"]);
  const models = rows("harbour");
  const [,mass] = models.find(r => r[2] === "שקע")!;
  expect(models.filter(r => r[2] === "צף" && +r[1] > +mass).map(r => [r[0], +r[1]-Number(mass)]))
    .toEqual([["רפסודה",10]]);
  expect(rows("thermometer").map(([id,start,end]) => [id,+end,+end-Number(start)]))
    .toEqual([["א",21,7],["ב",26,3],["ג",21,-3]]);
});

it("distinguishes a fixed shape from a changing pile, liquid surface and gas volume", () => {
  expect(rows("containers").map(([letter,shape,space]) =>
    [letter, shape === "נשמרה" ? "solid" : space === "כל החלל" ? "gas" : "liquid"]))
    .toEqual([["כ","gas"],["ל","solid"],["מ","liquid"]]);
  expect(rows("rice").filter(r => r[1] === r[2]).map(r => r[0])).toEqual(["גרגר מסומן"]);
  const contact: Record<string,string> = {"למעלה":"לא","למטה":"כן","בצד":"בחלקו"};
  for (const [,position,wet] of rows("tilt")) expect(wet).toBe(contact[position]);
});
