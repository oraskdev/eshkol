import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = { prompt: string; answer: string; why: string };
type Sheet = { slug: string; band: string; topic: string; subjects: string[]; stages: { level: string; prompt: string }[] };
const read = (name: string) =>
  JSON.parse(readFileSync("src/lib/learning/worksheet-" + name + ".json", "utf8"));
const sheets: Sheet[] = read("index");
const tasks: Record<string, Task[]> = read("answers");
const names = ["observatory","stamps","repairs","bakery","weekends","journal","trail","orchard","shifts","tickets","mosaic"]
  .map(key => "months-" + key);
const table = (i: number) => worksheetTable(names[i])!.rows;
const cols = (i: number) => [1, 2].map(col => table(i).map(row => Number(row[col])));
const check = (i: number, results: string[]) =>
  expect(tasks[names[i]].map(t => t.answer), names[i]).toEqual(results);

it("binds eleven distinct data tables and forty-four tasks to the exact Year 3 subject and source",()=>{
  const prompts=new Set<string>();
  const datasets=new Set<string>();
  for(const k of names){
    const matches=sheets.filter(s=>s.slug===k);
    expect(matches).toHaveLength(1);
    const [sheet]=matches;
    expect(sheet).toMatchObject({topic:"calendar-month-lengths",band:"ג",subjects:["לוח שנה"]});
    expect(findTeachingSource(k)).toMatchObject({lesson:sheet.topic,title:expect.stringContaining("Year 3")});
    expect(sheet.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(tasks[k].map(t=>t.prompt)).toEqual(sheet.stages.map(t=>t.prompt));
    const data=worksheetTable(k)!;
    expect(data.rows).toHaveLength(3);
    data.rows.forEach(r=>expect(r).toHaveLength(3));
    datasets.add(JSON.stringify(data.rows));
    tasks[k].forEach(t=>{expect(t.why.length).toBeGreaterThan(20);prompts.add(t.prompt)});
  }
  expect(prompts.size).toBe(44);
  expect(datasets.size).toBe(11);
});

const days = (y:number,m:number) => new Date(Date.UTC(y,m,0)).getUTCDate();
const day = (m:number,d:number) => new Date(Date.UTC(2025,m-1,d)).getUTCDate();
it("checks leap nights, album overflow and compensating misprints",()=>{
  const feb=table(0).map(row=>days(Number(row[0]),2));
  expect(cols(0)).toEqual([feb,feb.map(d=>337+d)]);
  const nights=feb.map(d=>d-26+2);
  check(0,[table(0)[feb.indexOf(29)][0],nights[0]+" לילות. 26, 27, 28 בפברואר ו־1 במרץ",
    2*nights[1]+" תמונות",(feb[2]+2-nights[1])+" בפברואר"]);
  const [months,starts]=cols(1);
  expect(months).toEqual([4,5,6].map(m=>days(2025,m)));
  expect(starts).toEqual([1,1+months[0],1+months[0]+months[1]]);
  const extra=months.reduce((a,b)=>a+b)+5-90;
  check(1,[String(months[0]),String(starts[2]-1),91-starts[2]+" ביוני",Math.ceil(extra/4)+" דפים, "+(4-extra%4)+" מקומות ריקים"]);
  const [actual,printed]=cols(2);
  expect(actual).toEqual([7,8,9].map(m=>days(2025,m)));
  expect(actual.map((n,i)=>n-printed[i])).toEqual([1,0,-1]);
  check(2,[table(2)[1][0],"להוסיף "+actual[0]+" ביולי ולמחוק "+printed[2]+" בספטמבר",actual.reduce((a,b)=>a+b)+" משבצות",printed.reduce((a,b)=>a+b)+" משבצות. הסכום אינו מגלה את התקלה"]);
});
it("crosses month boundaries, rotates weekdays and accounts for diary pages",()=>{
  const pickup=table(3).map((r,i)=>day(i+5,parseInt(r[1])+4));
  expect(pickup[2]).toBe(1);
  check(3,[days(2025,5)-28+" ימים",pickup[0]+" ביוני, "+pickup[1]+" ביולי",4+1+" ימים",days(2025,7)-4+" ביולי"]);
  const [lengths]=cols(4);
  const week="ראשון שני שלישי רביעי חמישי שישי שבת".split(" ");
  const first=(lengths[0]+lengths[1])%7;
  const fridays=Array.from({length:lengths[2]},(_,i)=>i+1).filter(n=>(n-1+first)%7===5);
  check(4,[week[28%7],lengths[0]%7+" ימים, "+week[lengths[0]%7],week[first],fridays.length+" פעמים. "+fridays.join(", ")]);
  const [years,feb]=cols(5), pages=feb.map(d=>d+31);
  expect(years.map((n,i)=>n-pages[i])).toEqual([306,306,306]);
  check(5,["בסגולה","ירוק "+pages[0]+", סגול "+pages[1],"ירוק "+(60-pages[0])+" במרץ, סגול "+(60-31)+" בפברואר",years[0]-pages[0]+" עמודים בכל יומן"]);
  const [depart,span]=cols(6);
  const back=depart.map((n,i)=>day(12,n+span[i]));
  expect(back[1]).toBe(back[2]);
  check(6,[back[0]+" בינואר",32-depart[1]+" לילות בדצמבר, "+(back[1]-1)+" לילות בינואר","כן. שתי הקבוצות חוזרות ב־"+back[2]+" בינואר","החזרה תהיה ב־"+day(12,25+7)+" בינואר. יש לצאת לכל המאוחר ב־"+(31-7)+" בדצמבר"]);
});
it("compares harvests, recurring shifts, inclusive passes and complete weeks",()=>{
  const [[a,b,c]]=cols(7);
  expect(a).toBe(c);
  expect(a+31-b-c).toBe(1);
  check(7,["אוגוסט ואוקטובר",b+c+" ימים",b+c-a+" ימים","תמרים ביום אחד"]);
  const [start,step]=cols(8);
  const may=start.map((n,i)=>Array.from({length:12},(_,j)=>n+(j+1)*step[i]-30).filter(d=>d>0&&d<=12));
  expect(may[0][0]).toBe(may[1][0]);
  check(8,[start[0]+step[0]+" באפריל","אלון "+may[1][0]+" במאי, ברוש "+may[2][0]+" במאי","ארז, "+may[0][0]+" במאי","ארז "+may[0].join(", ")+". ברוש "+may[2].join(", ")+". יחד ב־"+may[0].find(n=>may[2].includes(n))+" במאי"]);
  const [buy,end]=cols(9),use=end.map((n,i)=>n-buy[i]+1);
  check(9,[table(9)[end.indexOf(31)][0],use[0]+" ימים. 25, 26, 27, 28","מרץ "+use[1]+" ימים ואפריל "+use[2]+" ימים",30-use[1]+" בפברואר"]);
  const [normal,leap]=cols(10),sum=normal.reduce((a,b)=>a+b);
  expect((leap[0]+leap[2]+1)%7).toBe(0);
  check(10,[table(10)[normal.findIndex((n,i)=>leap[i]!==n)][0],"רגילה "+sum+", מעוברת "+leap.reduce((a,b)=>a+b),Math.floor(sum/7)+" שורות מלאות ועוד "+sum%7+" אבנים","אבן אחת"]);
});
