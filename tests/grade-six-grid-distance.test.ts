import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "grid-distance-grade-six";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "survey-" + k;
const rows = (k: string) => worksheetTable(slug(k))!.rows;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;

const rubric: Record<string, RegExp[]> = {
  relay: [/1020.*1223.*מערב/, /1122.*3.*1321.*4/, /400.*560/, /1221.*5/],
  ridge: [/1323.*160/, /60, 100, 70, 120, 130, 160.*1121.*1221/, /130.*100/, /60, 80, 90, 110, 140, 160/],
  water: [/1123.*1220/, /1323, 1322, 1321, 1221, 1220/, /8.*6/, /1121, 1021, 1020, 1120.*10/],
  plots: [/1022, 1222, 1322.*שני/, /2,500.*15,000/, /1223.*1123.*1222/, /17,500.*2,500/],
  ferry: [/1121.*1221.*מזרחה/, /7.*28/, /20.*8/, /17.*גשר/],
  owls: [/1022.*ארבעה/, /16.*שמונה.*16.*ארבעה/, /4.*2.*שניים/, /שוב.*לא נבדק.*לזהות/],
  shadow: [/1021.*1221.*אי אפשר/, /180.*שני/, /1023.*1323.*300.*120/, /לא.*4.*5/],
  museum: [/1021.*1223.*מזרחה.*צפונה/, /150.*450/, /12.*900/, /14.*2,100.*1,200/],
  dig: [/מטבע.*0402/, /1123.*עמוד/, /0204.*0303.*שני/, /שער.*0102/],
  post: [/1122.*1222.*שלושה.*אחד/, /2, 3, 1, 1, 3/, /3, 2, 2, 2, 4.*10.*13/, /3.*4.*11.*12/],
};
it("limits these sources and printables to Grade 6 spatial geography and its geography parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ו");
    expect([...item.subjects].sort()).toEqual(["גאוגרפיה","גאוגרפיה וייצוג מרחבי"]);
    expect(findTeachingSource(item.slug)).toMatchObject({ lesson: topic, url: "https://www.gov.uk/government/publications/national-curriculum-in-england-geography-programmes-of-study/national-curriculum-in-england-geography-programmes-of-study" });
  }
});

it("pairs 40 distinct graded tasks with worked answers and ten separate maps", () => {
  const sheets: { slug:string; method:string; stages:{level:string; prompt:string}[] }[] = read("worksheet-index");
  const passages = new Set(), tables = new Set(), prompts = new Set();
  for (const [k, tests] of Object.entries(rubric)) {
    const item = sheets.find(s => s.slug === slug(k))!;
    passages.add(item.method);
    tables.add(JSON.stringify(rows(k)));
    expect(item.stages.map(s => s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[item.slug].map(s => s.prompt)).toEqual(item.stages.map(s => s.prompt));
    tests.forEach((criterion,i) => {
      prompts.add(item.stages[i].prompt);
      expect(answer(k,i+1), k).toMatch(criterion);
      expect(bank[item.slug][i].why.length).toBeGreaterThan(32);
    });
  }
  expect([passages.size,tables.size,prompts.size]).toEqual([10,10,40]);
});

// The rendered table starts at the east edge in RTL. Read the actual labels.
function decode(k: string) {
  const table = worksheetTable(slug(k))!;
  expect(table.headers).toEqual(["שורה", "13", "12", "11", "10"]);
  expect(table.rows.map(r => r[0])).toEqual(["23", "22", "21", "20"]);
  const field = new Map<number, string>();
  for (const row of table.rows) {
    expect(row).toHaveLength(5);
    row.slice(1).forEach((s, i) => field.set(Number(table.headers[i + 1] + row[0]), s));
  }
  const find = (label: string) => [...field].filter(([,s]) => label === s).map(([n]) => n);
  return { field, find };
}
function distance(a: number, b: number) {
  return Math.abs(a % 100 - b % 100) + Math.abs(Math.floor(a / 100) - Math.floor(b / 100));
}
function path(...points: number[]) {
  return points.slice(1).reduce((d, p, i) => d + distance(points[i], p), 0);
}
const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);

it("checks handoffs, scale, two crossing options and the local grid conversion", () => {
  const runner = decode("relay");
  const [start, well, tree, flag, sand] = ["שער","באר","עץ","דגל","חול"].map(s => runner.find(s)[0]);
  expect([start,well,tree,flag,sand]).toEqual([1020,1122,1321,1223,1221]);
  expect([well,tree].map(n => distance(start,n))).toEqual([3,4]);
  expect([well,tree,sand].map(n => 80 * path(start,n,flag))).toEqual([400,560,400]);
  const museum = decode("museum");
  const [inn,mill,fort,port,market] = ["חאן","טחנה","מצודה","נמל","שוק"].map(s => museum.find(s)[0]);
  expect([mill,fort]).toEqual([1021,1223]);
  const first = path(inn,mill,fort,port);
  const second = path(inn,fort,mill,port);
  expect([path(inn,mill,market)*150,first*2,first*150,second,second*150,(second-first)*150])
    .toEqual([450,12,900,14,2100,1200]);
  const crossing = decode("ferry");
  const walk = (via: string) => path(crossing.find("בית")[0], ...crossing.find(via).sort(), crossing.find("ביתן")[0]);
  expect(crossing.find("רציף").sort()).toEqual([1121,1221]);
  const bridge = walk("גשר")*4;
  const boat = (walk("רציף")-1)*4+3;
  expect([bridge, boat+9, bridge-boat-9, bridge-boat]).toEqual([28,20,8,17]);
  expect(bridge).toBeLessThan(boat+20);
  const dig = decode("dig");
  const local = ["מטבע","עמוד","באר","שער","כד"].map(s => dig.find(s)[0]-919);
  expect(local.map(n => String(n).padStart(4,"0"))).toEqual(["0402","0204","0303","0201","0102"]);
  expect(distance(local[1],local[2])).toBe(2);
});

it("recomputes cumulative ascent, observation counts, and catchments cell by cell", () => {
  const heights = decode("ridge");
  const profile = (ids: number[]) => ids.map(n => Number(heights.field.get(n)));
  const climbs = profile([1021,1121,1221,1321,1322,1323]);
  expect(climbs).toEqual([60,100,70,120,130,160]);
  expect(Math.max(...profile([...heights.field.keys()]))).toBe(160);
  expect(sum(climbs.slice(1).map((n,i) => Math.max(0,n-climbs[i])))).toBe(130);
  expect(profile([1021,1022,1023,1123,1223,1323])).toEqual([60,80,90,110,140,160]);
  const calls = decode("owls");
  expect(calls.find("0")).toEqual([1022]);
  expect(calls.find("—")).toHaveLength(4);
  for (const east of [false,true]) {
    const counts = [...calls.field].filter(([n,v]) => (n>=1200)===east && v!=="—").map(([,v]) => Number(v));
    expect([counts.length,sum(counts),sum(counts)/counts.length]).toEqual(east ? [4,16,4] : [8,16,2]);
  }
  const water = decode("water");
  const move: Record<string,number> = {צפון:1, דרום:-1, מערב:-100, מזרח:100};
  function flow(n: number, changed: boolean) {
    const route = [n];
    while (route.length<=16) {
      const label = changed && n===1121 ? "מזרח" : water.field.get(n)!;
      if (label==="כחול" || label==="ירוק") return route;
      n += move[label];
      route.push(n);
    }
    throw Error("flow cycle or outside grid");
  }
  expect(flow(1323,false)).toEqual([1323,1322,1321,1221,1220]);
  const land = [...water.field.keys()].filter(n => n!==1123 && n!==1220);
  const green = (changed: boolean) => land.filter(n => flow(n,changed).at(-1)===1220);
  expect([land.length-green(false).length, green(false).length,green(true).length]).toEqual([8,6,10]);
  expect(green(true).filter(n => !green(false).includes(n)).sort()).toEqual([1020,1021,1120,1121]);
});

it("tests every proposed orchard connection, shaded detour and station assignment", () => {
  const plot = decode("plots");
  const olives = plot.find("זית");
  expect(olives.filter(n => n%100===22).sort()).toEqual([1022,1222,1322]);
  const connects = (add: number) => {
    const seen = new Set([olives[0]]);
    for (const p of seen) for (const n of [...olives,add]) if (distance(p,n)===1) seen.add(n);
    return seen.size===olives.length+1;
  };
  expect(plot.find("עשב").filter(connects)).toEqual([1223]);
  expect(olives.filter(n=>distance(n,1223)===1)).toEqual([1123,1222]);
  expect([olives.length*50**2,(olives.length+1)*50**2,20000-(olives.length+1)*50**2]).toEqual([15000,17500,2500]);
  const shade = decode("shadow");
  const costs = Array.from({length:6}, () => new Set<number>());
  function trace(n: number, steps: number, sunny: number) {
    if (n===shade.find("בית")[0]) { costs[steps].add(sunny); return; }
    if (steps===5) return;
    for (const [p,s] of shade.field) if (s!=="קיר" && distance(p,n)===1)
      trace(p,steps+1,sunny+Number(s==="שמש"));
  }
  trace(shade.find("גן")[0],0,0);
  expect(costs.slice(0,5).flatMap(s=>[...s])).toEqual([2]);
  expect(costs[3].has(2) && costs[5].has(0)).toBe(true);
  const post = decode("post");
  const houses = [1023,1323,1022,1121,1020];
  expect(post.find("בית").sort()).toEqual([...houses].sort());
  const distances = (station: string) => houses.map(n=>distance(n,post.find(station)[0]));
  expect(distances("א")).toEqual([2,3,1,1,3]);
  expect(distances("ב")).toEqual([3,2,2,2,4]);
  expect([sum(distances("א")),sum(distances("ב"))]).toEqual([10,13]);
  houses[4]=1320;
  expect(["א","ב"].map(s=>[Math.max(...distances(s)),sum(distances(s))])).toEqual([[4,11],[3,12]]);
});
