import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const rows = (name:string) => worksheetTable("geo3-"+name)!.rows;
const cases: Record<string, RegExp[]> = {
  post: [/המגרש/, /הבית הוורוד/, /מזרחה, מזרחה ודרומה/, /ממערב/],
  detour: [/הגשר/, /האגם/, /צפונה, פעמיים מזרחה ודרומה/, /ארבעה/],
  meeting: [/הספסל/, /במדשאה/, /מזרחה ואז דרומה/, /שני צעדים.*הסלע.*הספסל/],
  water: [/שניים/, /ברז/, /מרכז השורה הצפונית/, /^לא/],
  island: [/חמש/, /שני איים.*שלוש.*שתיים/, /הדרומית בטור המערבי/, /שני איים/],
  keys: [/גן/, /במזרח השורה האמצעית.*במרכז השורה הדרומית/, /לב, כוכב, עיגול/, /ארבעה גנים.*בכוכב/],
};

it("includes six standalone Grade 3 maps with all four graded tasks and an age-matched source", () => {
  const sheets = gradeSubjectSheets("ג","גאוגרפיה",worksheetEntries());
  expect(gradeSubjectPages().some(p=>p.grade.slug==="3" && p.subject.slug==="geography")).toBe(true);
  const levels=["בסיס","ביניים","יישום","העמקה"];
  for (const level of levels) expect(new Set(sheets.filter(w=>w.levels.includes(level)).map(w=>w.slug)).size).toBeGreaterThanOrEqual(10);
  const prompts = new Set<string>();
  for (const [key, checks] of Object.entries(cases)) {
    const slug = "geo3-"+key;
    const topic = ["post","detour","meeting"].includes(key) ? "map-compass-neighbours" : "map-symbols-and-keys";
    expect(sheets.filter(s=>s.slug===slug)).toMatchObject([{band:"ג",subjects:["גאוגרפיה"],levels,topic}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson:topic,issuer:"Department for Education"});
    expect(worksheetTable(slug)?.headers).toEqual(["מזרח","מרכז","מערב"]);
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,answer,why},i)=>{
      expect(prompt.startsWith(levels[i]+" · ")).toBe(true);
      prompts.add(prompt.split(" · ")[1]);
      expect(answer).toMatch(checks[i]);
      expect(why.length).toBeGreaterThan(20);
    });
  }
  expect(prompts.size).toBe(24);
});

// In the RTL grid, index zero is east. Each move crosses exactly one shared edge.
const neighbours = (i:number) => Array.from({length:9},(_,j)=>j).filter(j=>
  Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))===1);
it("replays the routes and independently computes the detour distance",()=>{
  const a=rows("post").flat(), d=a.indexOf("דואר");
  expect(a[d+3]).toBe("מגרש");
  expect(a.indexOf("כיכר")-1).toBe(a.indexOf("בריכה")+3);
  expect([d-1,d-2,d+1].map(i=>a[i])).toEqual(["גינה","בריכה","בית ורוד"]);
  const b=rows("detour").flat();
  const allowed=(i:number)=>!["גשר","אגם"].includes(b[i]);
  let frontier=[b.indexOf("תחנה")];
  for (let step=0;step<4;step++) {
    expect(frontier).not.toContain(b.indexOf("שוק"));
    frontier=frontier.flatMap(neighbours).filter(allowed);
  }
  expect(frontier).toContain(b.indexOf("שוק"));
  expect(neighbours(b.indexOf("חצר")).filter(allowed).map(i=>b[i])).toEqual(["תחנה"]);
  const m=rows("meeting").flat(), tent=m.indexOf("אוהל"), pier=m.indexOf("מזח");
  expect([m[pier+1],m[pier+1-3],m[tent+3-1],m[tent-1]]).toEqual(["ספסל","מדשאה","מדשאה","דקל"]);
  expect(neighbours(pier+2).filter(i=>neighbours(4).includes(i)).map(i=>m[i])).toEqual(["סלע","ספסל"]);
});

it("tests both legend changes and counts islands using connected cells",()=>{
  const w=rows("water").flat();
  const taps=()=>w.flatMap((x,i)=>x==="טיפה"?[i]:[]);
  const suitable=(i:number)=>["שמש","עלה"].every(v=>neighbours(i).some(j=>w[j]===v));
  expect(taps()).toEqual([1,8]);
  expect(taps().filter(suitable)).toEqual([1]);
  w[0]="סגור";
  expect(taps().filter(suitable)).toEqual([]);
  function islands(extra=-1) {
    const land=new Set(rows("island").flat().flatMap((x,i)=>x==="חול"||i===extra?[i]:[]));
    const sizes=[];
    for(const cell of land){
      const visit=(i:number):number=>land.delete(i)?1+neighbours(i).reduce((sum,j)=>sum+visit(j),0):0;
      sizes.push(visit(cell));
    }
    return sizes.sort();
  }
  expect(islands()).toEqual([2,3]);
  expect(islands(8)).toEqual([6]);
  expect(islands(0)).toEqual([2,4]);
  const k=rows("keys").flat();
  expect(k[4]).toBe("לב");
  expect(k.filter(x=>x==="לב")).toHaveLength(4);
  expect(k.flatMap((x,i)=>x==="כוכב"?[i]:[])).toEqual([3,7]);
  const legend:Record<string,string>={"כוכב":"עיגול","עיגול":"לב","לב":"כוכב"};
  expect(k.slice(3,6).reverse().map(x=>legend[x])).toEqual(["לב","כוכב","עיגול"]);
});
