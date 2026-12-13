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
const names = ["library", "art", "bridges", "garden", "post", "clubs", "parcels", "camp", "bus", "theatre"]
  .map(key => "calendar-" + key);
const table = (i: number) => worksheetTable(names[i])!.rows;
const cols = (i: number) => [1, 2].map(col => table(i).map(row => Number(row[col])));
const check = (i: number, results: string[]) =>
  expect(tasks[names[i]].map(t => t.answer), names[i]).toEqual(results);

it("binds ten distinct data tables and forty tasks to the exact Year 2 subject and source",()=>{
  const prompts=new Set<string>();
  const datasets=new Set<string>();
  for(const k of names){
    const matches=sheets.filter(s=>s.slug===k);
    expect(matches).toHaveLength(1);
    const [sheet]=matches;
    expect(sheet).toMatchObject({topic:"days-between-dates",band:"ב",subjects:["לוח שנה"]});
    expect(findTeachingSource(k)).toMatchObject({lesson:sheet.topic,title:expect.stringContaining("Year 2")});
    expect(sheet.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(tasks[k].map(t=>t.prompt)).toEqual(sheet.stages.map(t=>t.prompt));
    const data=worksheetTable(k)!;
    expect(data.rows).toHaveLength(3);
    data.rows.forEach(r=>expect(r).toHaveLength(3));
    datasets.add(JSON.stringify(data.rows));
    tasks[k].forEach(t=>{expect(t.why.length).toBeGreaterThan(20);prompts.add(t.prompt)});
  }
  expect(prompts.size).toBe(40);
  expect(datasets.size).toBe(10);
});

it("separates nights elapsed, dates occupied and crossing a month boundary", () => {
  const [borrow, back] = cols(0);
  const nights = back.map((d,i) => d-borrow[i]);
  const early = Math.min(...back);
  const late = nights[0]-3;
  expect(late).toBeLessThan(nights[2]);
  check(0, [
    `${table(0)[back.indexOf(early)][0]}, ${early} במרץ`,
    `ים ${nights[0]}, יער ${nights[2]}`,
    `ב־${back[1]+2} במרץ, ${nights[1]+2} לילות`,
    `לא. ים ${late} לילות ויער ${nights[2]}`,
  ]);
  const [open, close] = cols(1);
  const [painting, sculpture, photo] = open.map((d,i) =>
    Array.from({length: close[i]-d+1}, (_,n) => d+n));
  const overlap = painting.filter(d => sculpture.includes(d));
  expect(overlap).toHaveLength(1);
  expect(open[2]-close[1]).toBe(2);
  check(1, [
    `${overlap[0]} במאי`, `פסל ${sculpture.length}, צילום ${photo.length}`,
    `${close[1]+1} במאי`, `${new Set([...painting,...sculpture]).size} ימים`,
  ]);
  const [leave, cave, home] = table(2).map(([,month,date]) =>
    Date.UTC(2026, ["אפריל","מאי"].indexOf(month)+3, Number(date))/86400000);
  const day = (n: number) => new Date(n*86400000).getUTCDate();
  expect(new Date((cave+1)*86400000).getUTCMonth()).toBe(4);
  check(2, [
    `${day(cave+1)} במאי`, `עד הביקור ${cave-leave}, אחריו ${home-cave}`,
    `${day(home-1)} במאי, ${home-leave-1} לילות`, `${day(home-6)} באפריל`,
  ]);
});

it("reconstructs watering cycles, postal arrivals, weekdays and packing deadlines", () => {
  const [first, second] = cols(3);
  const gaps = second.map((d,i) => d-first[i]);
  const third = second.map((d,i) => d+gaps[i]);
  expect(gaps[1]-gaps[0]).toBe(1);
  expect(third[0]).toBe(third[2]);
  const reunion = Array.from({length:30},(_,n)=>n+1).find(d =>
    d>third[0] && (d-first[0])%gaps[0]===0 && (d-first[2])%gaps[2]===0);
  check(3, [
    `${gaps[2]} ימים`, "ורד, יום אחד יותר",
    `נענע ${third[0]}, ורד ${third[1]}, זית ${third[2]}. נענע וזית`, `${reunion} ביוני`,
  ]);
  const [sent, travel] = cols(4);
  const [boat, flower, balloon] = sent.map((d,i) => d+travel[i]);
  expect(boat).toBe(balloon);
  check(4, [
    `${flower} ביולי`, `סירה ובלון, ${boat} ביולי`, `${flower+3-boat} ימים`, `${balloon-travel[1]} ביולי`,
  ]);
  const [music, art, dance] = cols(5)[1];
  const weekdays = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
  const weekday = (d: number) => weekdays[(d-music)%7];
  table(5).forEach(([,name,d]) => expect(name).toBe(weekday(Number(d))));
  check(5, [
    `${weekday(art)}, ${art} בחודש`, `מהנגינה ${dance-music}, מהציור ${dance-art}`,
    `${weekday(art+7)}, ${art+7} בחודש`, `נגינה ב־${music+7}, יום ${weekday(13)} ב־13`,
  ]);
  const [due, prep] = cols(6);
  const [blue, green, yellow] = due.map((d,i) => d-prep[i]);
  expect(green).toBeLessThan(blue);
  expect(yellow).toBe(blue);
  let free = yellow-1;
  while ([blue,green].includes(free)) free--;
  check(6, [
    `${yellow} במרץ`, `כחולה ${blue}, ירוקה ${green}. הירוקה קודמת`,
    `כחולה וצהובה, ${yellow} במרץ`, `${free} במרץ`,
  ]);
});

it("solves the missing camp dates, cancelled visit and incorrect countdown", () => {
  const [[opening,,party],[,elapsed]] = cols(7);
  const walk = opening+elapsed, game = party-2;
  expect(party-opening).toBe(7);
  expect(table(7)[2][0]).toBe("מסיבה");
  expect((walk+1-opening)-(party-walk-1)).toBe(1);
  check(7, [
    "המסיבה", `טיול ב־${walk}, למסיבה ${party-opening} ימים מהפתיחה`,
    `${game} באוגוסט, ${game-walk} ימים אחרי הטיול`, "מהפתיחה לטיול, ביום אחד",
  ]);
  const next = table(8).map(([name,a,b]) => ({
    name, day: Math.min(...[+a,+b].filter(d => d>10)), later: +b,
  }));
  expect(next[1].day).toBe(11);
  const order = [...next].sort((a,b) => a.later-b.later);
  check(8, [
    "ב"+next[1].name, `כיכר ${next[0].day}, מתנ״ס ${next[2].day}`,
    `${next[0].day-next[2].day} ימים`,
    `${order.map(o=>o.name).join(", ")}. ${order[2].later-order[0].later} ימים`,
  ]);
  const [written, left] = cols(9);
  const mistakes = written.map((d,i) => d+left[i]!==20 ? i : -1).filter(i=>i>=0);
  expect(mistakes).toHaveLength(1);
  const last = written.indexOf(Math.max(...written)), bad = mistakes[0], delayed = 20+2;
  check(9, [
    `${table(9)[last][0]}, ${20-written[last]} ימים`, `${written[0]+left[0]} ביוני`,
    `${table(9)[bad][0]}, ${20-written[bad]} ימים`, `${delayed} ביוני, ${delayed-written[last]} ימים`,
  ]);
});
