import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const rows = (name:string) => worksheetTable("sky3-"+name)!.rows;
const cases: Record<string,RegExp[]> = {
  buttons: [/צהוב/,/כחול.*כדור הארץ.*לבן.*ירח/,/כחול.*החדש/,/כן.*מקיף.*כחול/],
  stations: [/עלה/,/הלב.*לא הושלמה/,/הלב.*אחת/,/לא.*חסר.*תנועת הירח/],
  window: [/א\./,/מעל השמש.*מימין לארץ/,/משמאל/,/רק אם.*לימין השמש/],
  repair: [/ג\./,/השמש במקום את הארץ/,/מתרחקת.*נשאר מאחור/,/נזיז.*מרכז/],
  actors: [/תמר/,/הקפת הירח/,/הקיפי את יואב.*תמר/,/תמר מקיפה את יואב ולילך מקיפה את תמר/],
  gaps: [/נוגה/,/צדק.*אורנוס/,/מאדים, צדק, שבתאי, אורנוס, נפטון/,/כן.*אחרי נוגה.*לפני מאדים/],
  route: [/צדק/,/לכיוון השמש.*שבתאי וצדק.*מאדים/,/ארבעה צעדים ושלושה כרטיסים/,/ב.*שלושה.*שניים.*אין זו הוכחה/],
  proof: [/צדק/,/חמישי.*לשלישי/,/כדור הארץ, מאדים, צדק, שבתאי/,/לא.*כל זוג/],
  pairs: [/כוכב חמה/,/שבתאי.*שישי/,/מאדים.*רביעי.*צדק.*חמישי/,/מאדים וצדק/],
  signals: [/כדור הארץ/,/צדק/,/שבתאי.*אורנוס/,/מיד לפני נפטון.*שבתאי נפסל/],
};
it("serves four distinct graded activities with worked keys and a Grade 3 standard on every sheet",()=>{
  const prompts = new Set<string>();
  const entries=worksheetEntries();
  for(const [i,[key,answers]] of Object.entries(cases).entries()){
    const slug="sky3-"+key;
    const matches=entries.filter(r=>r.slug===slug);
    expect(matches).toHaveLength(1);
    const topic=i<5?"moon-earth-orbit-model":"planet-order-map";
    const levels=["בסיס","ביניים","יישום","העמקה"];
    expect(matches[0]).toMatchObject({band:"ג",subjects:["אסטרונומיה"],topic,levels});
    expect(findTeachingSource(slug)).toMatchObject({lesson:topic,printLabel:"Texas TEKS, Grade 3, S.3.9."+(i<5?"A":"B")});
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

it("follows the model transitions independently of the printed solutions",()=>{
  const orbits=new Map(rows("buttons").map(([body,,center])=>[body,center.replace(/^ה/,"")]));
  expect(orbits.get(orbits.get("לבן")!)).toBe("צהוב");
  const stations=new Map(rows("stations").map(([start,next])=>[start,next]));
  let position="כוכב סגול", laps=0;
  for(let i=0;i<5;i++){
    position=stations.get(position)!;
    if(position==="כוכב סגול") laps++;
  }
  expect([position,laps]).toEqual(["לב",1]);
  expect([...rows("window").map(r=>r[2]),"משמאל"]).toEqual(["מעל","מימין","מתחת","משמאל"]);
  expect(rows("repair").filter(r=>r[2]==="לכרטיס הארץ").map(r=>r[0])).toEqual(["ג"]);
  const [sun,earth,moon]=rows("actors").map(r=>r[0]);
  expect([[moon,sun],[sun,earth]]).toEqual([["לילך","תמר"],["תמר","יואב"]]);
});

it("checks the omitted planets, journey lengths, swap, folds and clues from solar order",()=>{
  const order=["כוכב חמה","נוגה","כדור הארץ","מאדים","צדק","שבתאי","אורנוס","נפטון"];
  const between=(a:string,b:string)=>order.slice(order.indexOf(a)+1,order.indexOf(b));
  expect(rows("gaps").flatMap(([,a,b])=>between(a,b))).toEqual(["נוגה","צדק","אורנוס"]);
  expect(rows("route").map(([,a,b])=>order.indexOf(b)-order.indexOf(a))).toEqual([2,-3,4]);
  const swap=rows("proof").flatMap(r=>r.slice(1));
  [swap[1],swap[3]]=[swap[3],swap[1]];
  expect(swap).toEqual(order.slice(1,-1));
  expect(rows("pairs").map(r=>r.slice(1))).toEqual(order.slice(0,3).map((v,i)=>[v,order[7-i]]));
  expect(order.slice(3,5)).toEqual(["מאדים","צדק"]);
  expect(between("נוגה","מאדים")).toEqual(["כדור הארץ"]);
  expect(between("מאדים","שבתאי")).toEqual(["צדק"]);
  expect(between("צדק","נפטון")).toEqual(["שבתאי","אורנוס"]);
});

it("links only populated astronomy grades and retains the exact third-grade union",()=>{
  const pages=gradeSubjectPages().filter(p=>p.subject.slug==="astronomy");
  expect(pages.map(p=>p.grade.slug)).toEqual(["3","4","5","6","7","8","9","10","11","12"]);
  const sheets=gradeSubjectSheets("ג","אסטרונומיה");
  expect(new Set(sheets.map(w=>w.slug)).size).toBe(14);
  expect(sheets.every(w=>w.levels.length===4)).toBe(true);
});
