import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "grid-references-grade-five";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "atlas-" + k;
const rows = (k: string) => worksheetTable(slug(k))!.rows;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;

const rubric: Record<string, RegExp[]> = {
  station: [/23.*גשר.*44/,/עץ.*32.*דרום מזרח/,/11, 12, 22, 23.*3/,/6.*מזרחה.*צפונה/],
  beacons: [/14, 43, 22, 31/,/22.*31/,/33 חול.*23 סלע.*22 מגדלור/,/ע.*34.*13.*41/],
  canal: [/דקל.*24.*ברז.*34/,/22.*32.*אין גשר/,/באר.*קפה.*75/,/5.*125.*50/],
  rain: [/18.*14.*41.*10/,/23.*8.*32.*16.*8.*דרום מזרח/,/18, 10, 12, 8.*48.*12/,/52.*13.*12/],
  refuge: [/A.*24.*B.*33.*C.*22.*D.*31/,/A, B ו־C/,/D.*41.*32.*21/,/4.*14.*34.*43.*34.*12.*21/],
  parade: [/22.*23/,/כינור.*חליל.*43/,/גן.*קיר.*שער.*6.*180/,/קיר, גן, חליל, כינור, במה ושער.*שמאלה/],
  archive: [/34.*בניין.*שביל.*12.*שביל/,/13.*42.*4/,/6.*6.*קבוע/,/לא.*31.*32.*אי אפשר/],
  bus: [/21.*13.*2/,/כיכר.*23.*2.*אחד/,/שמונה ושמונה.*אין/,/שמונה ושבע.*שמונה ושש עשרה/],
  springs: [/11.*14.*3/,/40.*120.*שלושה/,/סלע.*נוף.*אלה.*מעיין.*160/,/6.*240.*40/],
  tiles: [/24.*34/,/23.*12/,/41.*41.*42.*43/,/14.*עץ.*11.*שער/],
};
it("limits these sources and printables to Grade 5 spatial geography and its geography parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ה");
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

// Decode printed labels, so switching either axis or sorting as LTR fails tests.
function mapFor(k:string) {
  const table = worksheetTable(slug(k))!;
  expect(table.headers).toEqual(["שורה", "4", "3", "2", "1"]);
  expect(rows(k).map(r=>r[0])).toEqual(["4","3","2","1"]);
  const cells = new Map<number,string>();
  for (const row of rows(k)) {
    expect(row.length).toBe(5);
    row.slice(1).forEach((label,i)=>cells.set(Number(table.headers[i+1]+row[0]),label));
  }
  const find = (label:string) => [...cells.keys()].filter(n=>cells.get(n)===label).sort();
  const route = (path:number[]) => {
    for (let i=1;i<path.length;i++) expect(dist(path[i-1],path[i])).toBe(1);
    return path.map(n=>cells.get(n)).join(" ");
  };
  return {cells,find,route};
}
function dist(a:number,b:number) {
  return Math.abs(Math.floor(a/10)-Math.floor(b/10))+Math.abs(a%10-b%10);
}

it("locates landmarks and checks ordered paths, displacement, turns, depth and schedule", () => {
  const station=mapFor("station");
  expect(station.route([11,12,22,23])).toBe("שער באר דשא גשר");
  expect(station.find("עץ")).toEqual([32]);
  expect(station.find("קשת")).toEqual([44]);
  for (const via of [41,23]) expect(dist(11,via)+dist(via,44)).toBe(6);
  const coast=mapFor("beacons");
  expect(coast.find("מ").sort((a,b)=>b%10-a%10)).toEqual([14,43,22,31]);
  expect(coast.route([43,33,23,22])).toBe("מ ח ס מ");
  expect(coast.find("ע")).toEqual([13,32,34,41]);
  const canal=mapFor("canal");
  expect(canal.route([24,34])).toBe("דקל ברז");
  expect(canal.route([22,21,31,32])).toBe("כיכר באר קפה מאפייה");
  const bridgeDistances = [1,4].map(r=>25*(dist(22,20+r)+1+dist(30+r,32)));
  expect(bridgeDistances).toEqual([75,125]);
  expect(bridgeDistances[1]-bridgeDistances[0]).toBe(50);
  const parade=mapFor("parade");
  const turns=[22,23,33,43,42,32,22];
  expect(parade.route(turns)).toBe("שער במה כינור חליל גן קיר שער");
  expect(parade.route([...turns].reverse())).toBe("שער קיר גן חליל כינור במה שער");
  expect((turns.length-1)*30).toBe(180);
  const bus=mapFor("bus");
  expect(bus.route([21,22,23,24])).toBe("נמל שקד כיכר מטע");
  expect(bus.route([13,23,33,43])).toBe("באר כיכר גן שוק");
  const arrival=dist(21,23)*4;
  expect(arrival).toBe(5+dist(13,23)*3);
  const earliest=arrival+2-dist(13,23)*3;
  expect([earliest,earliest+dist(13,43)*3]).toEqual([7,16]);
  const springs=mapFor("springs");
  expect(springs.route([11,12,13,14])).toBe("חניון שיח גדר מערה");
  expect(springs.route([22,32,33,34,44])).toBe("יער סלע נוף אלה מעיין");
  const metres=120/dist(11,14);
  expect([metres,metres*dist(22,44),metres*(dist(22,41)+dist(41,44))-200]).toEqual([40,160,40]);
});

it("recalculates regional means, candidate constraints, changing uses and reflection", () => {
  const rain=mapFor("rain").cells;
  expect(Math.max(...Array.from(rain.values(),Number))).toBe(Number(rain.get(14)));
  expect(Number(rain.get(32))-Number(rain.get(23))).toBe(8);
  const mean=(ids:number[])=>ids.reduce((n,id)=>n+Number(rain.get(id)),0)/ids.length;
  expect([mean([14,24,13,23]),mean([31,41,32,42])]).toEqual([12,13]);
  const sites=mapFor("refuge");
  const valid=(drained:boolean)=>["A","B","C","D"].filter(id=>{
    const p=sites.find(id)[0];
    const adjacent=(label:string)=>sites.find(label).some(n=>dist(n,p)===1);
    return adjacent("חורשה") && adjacent("שביל") && (drained || !adjacent("ביצה"));
  });
  expect(valid(false)).toEqual(["D"]);
  expect(valid(true)).toHaveLength(4);
  const old=mapFor("archive");
  expect(old.find("גב")).toEqual([13,42]);
  expect(dist(13,42)).toBe(4);
  const gardens=(i:number)=>[...old.cells].filter(([,label])=>label[i]==="ג").map(([id])=>id);
  expect([gardens(0).length,gardens(1).length]).toEqual([6,6]);
  expect(gardens(1).filter(n=>dist(n,32)===1)).toEqual([31]);
  const tiles=mapFor("tiles");
  expect(tiles.find("?")).toEqual([12,23,34,41]);
  const mirror=(n:number)=>10*(5-Math.floor(n/10))+n%10;
  expect(tiles.find("?").map(n=>tiles.cells.get(mirror(n)))).toEqual(["שביל","דשא","ורד","שער"]);
  expect(tiles.route([11,12,13].map(mirror))).toBe("? שביל סלע");
  expect(tiles.cells.get(14)).not.toBe(tiles.cells.get(11));
});
