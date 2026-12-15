import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "map-routes-grade-four";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const slug = (k: string) => "compass-" + k;
const rows = (k: string) => worksheetTable(slug(k))!.rows;
const bank: Record<string, { prompt: string; answer: string; why: string }[]> = read("worksheet-answers");
const answer = (k: string, i: number) => bank[slug(k)][i - 1].answer;

const rubric: Record<string, RegExp[]> = {
  orchard: [/גפן.*תאנה/,/תמר.*לימון/,/גפן.*רימון.*ברז.*מחסן/,/ספסל.*לימון.*תמר.*מחסן/],
  pond: [/מגדל.*מערב.*סוכה.*מזרח/,/בקתה/,/גשר.*סלע.*חורשה.*סוכה.*40/,/אורן.*בקתה.*קנים.*40/],
  gallery: [/זכוכית.*צבע/,/עץ/,/צפונה.*4/,/דרומה, מערבה, דרומה ומערבה/],
  mail: [/ספרייה.*מאפייה.*מרפאה/,/מאפייה/,/מרפאה.*צפונה.*מזרחה.*כיכר.*מזרחה.*צפונה/,/ספרייה.*מכולת.*תחנה/],
  harbor: [/מ1.*מ2.*מ3/,/ש1.*ר1.*רציף/,/ר2.*מערבה.*ש4.*צפונה.*מ2/,/צפונה.*ש3.*מערבה.*מ2/],
  courtyard: [/מגרש.*פרגולה/,/דרומה.*2/,/זית.*2/,/גינה.*ברז.*2/],
  ridge: [/130.*דרום מזרח/,/ירידה.*30/,/50.*80.*100.*120.*70/,/50.*120.*130.*70.*10/],
  market: [/פרי.*לחם/,/מזרחה.*זיתים.*2/,/פרי.*תבלין.*זיתים.*לחם.*זיתים.*יציאה.*6/,/8.*דבש.*לחם.*פרי.*יציאה/],
  kite: [/שביל.*סככה/,/דגל.*חוף.*סככה/,/5.*מזח.*צעד אחד/,/לא.*3.*צבע שונה/],
  garden: [/א.*ד.*ברז/,/א, ג ו־ד/,/א ו־ג.*אין לצידה שביל/,/ב תתאים.*ה צמודה.*חסר לה שביל/],
};
it("limits these sources and printables to Grade 4 spatial geography and its geography parent", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(slug).sort());
  for (const item of entries) {
    expect(item.band).toBe("ד");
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

// Columns are stored east to west for the RTL HTML and PDF renderers.
function grid(key: string) {
  const table = worksheetTable(slug(key))!;
  expect(table.headers).toEqual(["מזרח","אמצע","מערב"]);
  const cells = table.rows.flat();
  expect(table.rows.map(r => r.length)).toEqual([3,3,3]);
  const point = (name: string) => {
    const i = cells.indexOf(name);
    expect(i).toBeGreaterThanOrEqual(0);
    return [2 - i % 3, 2 - Math.floor(i / 3)];
  };
  function distance(a: string, b: string) {
    const [x,y] = point(a), [u,v] = point(b);
    return Math.abs(x-u) + Math.abs(y-v);
  }
  function walk(path: string) {
    const names = path.split(" ");
    return names.slice(1).map((name,i) => {
      expect(distance(names[i], name)).toBe(1);
      const [x,y] = point(names[i]), [u,v] = point(name);
      return x<u ? "E" : x>u ? "W" : y<v ? "N" : "S";
    }).join("");
  }
  return {cells,walk,distance,point};
}

it("checks detours, route order, the two shortest deliveries and symbols", () => {
  const orchard = grid("orchard");
  expect(orchard.walk("שער גפן תאנה")).toBe("NN");
  expect(orchard.walk("רימון תמר לימון")).toBe("ES");
  expect(orchard.walk("שער גפן רימון ברז מחסן")).toBe("NENE");
  expect(orchard.walk("שער ספסל לימון תמר מחסן").length).toBe(orchard.distance("שער","מחסן"));
  const pond = grid("pond");
  for (const path of ["מגדל גשר סלע חורשה סוכה","מגדל אורן בקתה קנים סוכה"]) {
    expect(pond.walk(path).length*10).toBe(40);
  }
  const gallery = grid("gallery");
  expect(gallery.walk("זכוכית צבע")).toBe("S");
  expect(gallery.walk("כניסה צילום מסכות עץ מוזיקה")).toBe("ENEN");
  expect(gallery.walk("מוזיקה עץ מסכות צילום כניסה")).toBe("SWSW");
  const mail = grid("mail");
  expect(mail.walk("דואר מרפאה מאפייה")).toBe("NE");
  expect(mail.walk("דואר כיכר מאפייה")).toBe("EN");
  expect(mail.point("מכולת")).toEqual([0,mail.point("תחנה")[1]]);
  const harbor = grid("harbor");
  expect(harbor.cells.filter(n=>n.startsWith("מ"))).toEqual(["מ1","מ2","מ3"]);
  expect(harbor.walk("ר1 ש1 מ1")).toBe("EE");
  expect(harbor.walk("ר2 ש4 מ2")).toBe("WN");
  expect(harbor.walk("ר2 ש3 מ2")).toBe("NW");
});

it("recalculates times, height differences, shortest paths, parity and planting conditions", () => {
  const yard = grid("courtyard");
  expect(yard.walk("דקל ספסל שעון")).toBe("ES");
  expect(yard.distance("דקל","מחסן") - yard.distance("זית","מחסן")).toBe(2);
  expect(yard.cells.filter(c=>yard.distance(c,"דקל")===yard.distance(c,"זית"))).toEqual(["גינה","שעון","ברז"]);
  const ridge = grid("ridge");
  expect(ridge.walk("50 80 100 120")).toBe("NES");
  expect(ridge.walk("100 70")).toBe("N");
  expect(ridge.walk("50 120 130")).toBe("EE");
  expect([100-70,120-50,130-120]).toEqual([30,70,10]);
  const shop = grid("market");
  expect(shop.walk("כניסה פרי תבלין זיתים לחם זיתים יציאה").length).toBe(6);
  expect(shop.walk("כניסה דבש לחם דבש כניסה פרי פרחים מיץ יציאה").length).toBe(8);
  expect(shop.distance("כניסה","לחם")+shop.distance("לחם","פרי")+shop.distance("פרי","יציאה")).toBe(8);
  const kite = grid("kite");
  expect(kite.walk("דשא דגל חוף סככה מגדל מזח")).toBe("NESSW");
  expect(kite.distance("מזח","דשא")).toBe(1);
  let reachable = ["דשא"];
  for (let i=0;i<3;i++) reachable = kite.cells.filter(c=>reachable.some(x=>kite.distance(c,x)===1));
  expect(reachable).not.toContain("דשא");
  const plot = grid("garden");
  const suitable = (...taps:string[]) => plot.cells.filter(c=>c.length===1 && plot.distance(c,"שביל")===1 && taps.some(t=>plot.distance(c,t)===1)).sort();
  expect(suitable("ברז")).toEqual(["א","ג"]);
  expect(suitable("ברז","מחסן")).toEqual(["א","ב","ג"]);
});
