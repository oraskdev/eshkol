import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const keys = ["puppet", "shadows", "bread", "rhythm", "pond", "kite", "bus", "seeds", "soup", "keys"];
const slug = (k: string) => "weekday-" + k;
const data = (k: string) => worksheetTable(slug(k))!.rows;
const read = (name: string) =>
  JSON.parse(readFileSync("src/lib/learning/worksheet-" + name + ".json", "utf8"));
type Task = {prompt: string; answer: string; why: string};
const bank: Record<string, Task[]> = read("answers");
const check = (key: string, ...expected: string[]) =>
  expect(bank[slug(key)].map(item => item.answer), key).toEqual(expected);

const days = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
function shift(day: string, n: number) {
  expect(days).toContain(day);
  return days[(days.indexOf(day) + n + 7) % 7];
}
const times = ["בוקר", "צהריים", "ערב"];
function order(rows: string[][]) {
  const rank = (r: string[]) => days.indexOf(r[1]) * times.length + times.indexOf(r[2]);
  return [...rows].sort((a,b) => rank(a) - rank(b)).map(r=>r[0]);
}

it("connects ten original schedules to Grade 1 calendar reading at every named difficulty",()=>{
  const sheets: {slug:string; stages:{level:string; prompt:string}[]}[] = read("index");
  const prompts = new Set<string>();
  const tables = new Set<string>();
  for (const key of keys) {
    const k=slug(key);
    const matches=sheets.filter(s=>s.slug===k);
    expect(matches).toHaveLength(1);
    const sheet=matches[0];
    expect(sheet).toMatchObject({band:"א",subjects:["לוח שנה"],topic:"weekday-clues"});
    expect(findTeachingSource(k)).toMatchObject({lesson:"weekday-clues",title:expect.stringContaining("Year 1")});
    expect(sheet.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[k].map(t=>t.prompt)).toEqual(sheet.stages.map(s=>s.prompt));
    for (const task of bank[k]) {
      prompts.add(task.prompt);
      expect(task.why.length).toBeGreaterThan(20);
    }
    const rows=data(key);
    expect(rows).toHaveLength(3);
    rows.forEach(r=>expect(r).toHaveLength(3));
    tables.add(JSON.stringify(rows));
  }
  expect(tables.size).toBe(10);
  expect(prompts.size).toBe(40);
});

it("reconstructs overnight exchanges and sorts time labels instead of assuming row order",()=>{
  const homes=data("puppet");
  const on=(d:string)=>homes.find(r=>r[0]===d)!;
  const afterYael=shift(homes.find(r=>r[1]==="יעל")![0],1);
  expect(on(afterYael)[1]).toBe("גל");
  check("puppet",on("שני")[1],on(shift("שני",-1))[1],on(shift("רביעי",-1))[2],afterYael);
  const photos=data("shadows");
  const morning=photos.find(r=>r[2]==="בוקר")!;
  const together=order(photos.filter(r=>r[1]===morning[1]));
  const delayed=photos.map(r=>r===morning?[r[0],shift(r[1],1),r[2]]:r);
  check("shadows",morning[0],together.join(" ו")+" ביום "+morning[1],order(photos).join(", "),
    order(delayed).at(-1)+" ביום "+shift(morning[1],1)+" ב"+morning[2]);
  const bread=data("bread");
  const baked=(d:string)=>bread.find(r=>shift(r[1],1)===d)![0];
  const dot=bread.find(r=>r[2]==="נקודה")![1];
  check("bread",bread.find(r=>r[1]==="שבת")![2],shift(bread[0][1],1),
    "אופים "+baked("ראשון")+" ומכינים "+baked("שני"),"מכינים ב"+dot+" ואופים ב"+shift(dot,1));
});

it("checks rest days, inserted stops and the transition to a new week",()=>{
  const music=data("rhythm");
  const rests=days.slice(0,5).filter(day=>!music.some(r=>r[0]===day));
  check("rhythm",music.find(r=>r[0]==="חמישי")![1],rests[0],rests[1]+", נחים",shift(music[2][0],2));
  const pond=data("pond");
  const hidden=shift(pond[0][0],1);
  expect(shift(hidden,1)).toBe(pond[2][0]);
  check("pond",pond.find(r=>r[2]==="ענף")![0],hidden,"אתמול "+pond[0][2]+" ומחר "+pond[2][2],shift(pond[2][0],1));
  const kite=data("kite");
  const offsets=kite.map(r=>days.indexOf(r[0])*7+days.indexOf(r[1]));
  expect(offsets).toEqual([0,6,7]);
  const tomorrow=kite[offsets.indexOf(offsets[1]+1)];
  check("kite",kite[1][2],tomorrow[2],"נעיף בשבוע ה"+tomorrow[0],kite[offsets.indexOf(7)][2]+" ביום "+shift(kite[0][1],7));
});

it("verifies trips, dates, meal order and adjacent room bookings",()=>{
  const trips=data("bus");
  const destination=(day:string)=>trips.find(r=>r[0]===day)![2];
  const early=shift(trips.find(r=>r[2]==="יער")![0],-1);
  const sea=trips.find(r=>r[2]==="ים")![0];
  expect(days.indexOf(early)).toBeLessThan(days.indexOf(shift(sea,1)));
  check("bus",trips.find(r=>r[0]==="שלישי")![1],shift(sea,-1),
    "אתמול ל"+destination(shift("רביעי",-1))+" ומחר ל"+destination(shift("רביעי",1)),"הילדה ביום "+early);
  const seeds=data("seeds");
  const first=Number(seeds[0][0]),last=Number(seeds[2][0]);
  expect(seeds.map(r=>r[1])).toEqual([0,1,2].map(n=>shift("שישי",n)));
  check("seeds",seeds.find(r=>r[0]==="9")![2],String((first+last)/2),
    (last+1)+", "+shift(seeds[2][1],1),(first-1)+", "+shift(seeds[0][1],-1));
  const soup=data("soup");
  const [firstVeg,middle,lastVeg]=order(soup);
  const lunch=soup[0][1];
  check("soup",middle,"לפניו "+firstVeg+" ואחריו "+lastVeg,shift(lunch,1),
    firstVeg+" ב"+shift(lunch,-1)+" בבוקר, נאכל ב"+lunch);
  const room=data("keys");
  const both=room.filter(r=>r[1]==="פנוי"&&r[2]==="פנוי");
  const overnight=room.filter((r,i)=>r[2]==="פנוי" && room[i+1]?.[1]==="פנוי");
  expect(overnight).toHaveLength(1);
  expect(both).toHaveLength(1);
  expect([room[1][1],room[2][2]]).toEqual(["פנוי","פנוי"]);
  check("keys",room[0][1]==="פנוי"?"כן":"לא",both[0][0],"כן, "+room[1][0]+" בבוקר ו"+room[2][0]+" בערב",
    overnight[0][0]+" בערב ו"+shift(overnight[0][0],1)+" בבוקר");
});
