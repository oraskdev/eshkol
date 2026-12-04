import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";

function verify(slug: keyof typeof answers, values: (string | number)[]) {
  expect(answers[slug].map(row => row.answer)).toEqual(values.map(String));
}
const yes = (condition: boolean) => condition ? "כן" : "לא";

it("retains the named object and agrees with its head across original Hebrew notices", () => {
  verify("lost-property-noun-clues", ["סרגל","קופסה","סרגל"]);
  verify("unseen-nouns-classroom", ["דאגה","החדר","שמחה"]);
  verify("one-note-two-envelopes", ["מעטפות","לבנות","המדף"]);
  verify("describe-one-of-three-mugs", [2,"א","ב"]);
  verify("adjective-attaches-to-which-object", ["סרט","תמונה","לא"]);
  verify("repair-a-museum-plural-label", ["הקערות","העגולות","הצר"]);
  verify("garden-duty-tense-repair", ["אספה","תאסוף","עלים"]);
  verify("verbs-you-cannot-mime", ["יזכור","קיוותה","תקווה"]);
  verify("change-the-doers-keep-yesterday", ["ציירו","אתמול",1]);
});

it("requires a stated detail in the English stories, letters and signs", () => {
  verify("library-bag-story-evidence", ["green","blue","לא"]);
  verify("garden-plan-a1-reading", ["outside","inside","A"]);
  verify("letter-with-a-missing-detail", ["Friday","drum","A"]);
  verify("two-children-one-kite", ["Dana","Ben","א"]);
  verify("read-the-paint-table-cards", ["C","A","B"]);
  verify("snack-box-reading-note", [1,2,"box"]);
  verify("choose-a-door-sign", ["A","B","rug"]);
});

it("solves the coordinates and boundary cases against the actual printed table", () => {
  const grid = worksheetTable("grid-gate-or-garden")!;
  const gardenColumn = Number(grid.headers[grid.rows[0].indexOf("G")].split(" ")[1]);
  verify("grid-gate-or-garden", [gardenColumn,gardenColumn+1,yes(grid.rows[0].includes("P"))]);
  const tiles = worksheetTable("four-tiles-one-pin")!;
  const adjacent = (x: number,y: number) => tiles.rows.flatMap((row,iy) =>
    row.slice(1).filter((_,j) => Math.abs(j+.5-x)<=.5 && Math.abs(iy+.5-y)<=.5)).length;
  verify("four-tiles-one-pin", [adjacent(1,1),adjacent(2,0),adjacent(3,2)]);
  const map = worksheetTable("grid-detect-swapped-coordinates")!;
  const at = (x: number,y: number) => map.rows[y][map.headers.indexOf("עמודה "+x)];
  verify("grid-detect-swapped-coordinates", [at(2,1),at(1,2),yes(at(1,1)!==at(1,1))]);
});

it("distinguishes an observation from an inferred mechanism and lighting from shadow", () => {
  verify("choose-a-condensation-comparison", ["א","ג","לא"]);
  verify("condensation-observation-log", ["א","ב","לא"]);
  verify("dew-after-wiping", ["א","לא",3]);
  const cases = [{id:"א",east:1},{id:"ב",east:0},{id:"ג",east:-1}];
  verify("moon-model-fixed-lamp", [1,0,-1].map(east => cases.find(point => point.east===east)!.id));
  verify("moon-quarter-label-editor", ["ב","א","לא"]);
  verify("spot-the-model-eclipse", ["א","הראש","לא"]);
});

it("finds the longest allowable cut by exhaustive trial", () => {
  const longest = (...lengths: number[]) => Array.from({length:Math.min(...lengths)},(_,i)=>i+1)
    .filter(n=>lengths.every(l=>l%n===0)).at(-1)!;
  const ribbon=longest(28,42), strips=longest(20,30,16), kits=longest(18,24);
  verify("ribbon-cut-or-count", [ribbon,42/ribbon,(28+42)/ribbon]);
  verify("third-strip-changes-the-plan", [longest(20,30),strips,16/strips]);
  verify("identical-kits-divisor", [kits,18/kits,24/kits]);
});

it("validates Gregorian booking and century keys using actual month lengths", () => {
  const february=(year:number) => new Date(Date.UTC(year,2,0)).getUTCDate();
  const years=[2023,2028,1900,2000];
  verify("leap-test-four-kinds", [years.find(y=>y%4===0 && february(y)===28)!,
    years.find(y=>y%100===0 && february(y)===29)!,years.filter(y=>february(y)===29).length]);
  verify("february-booking-audit", [february(2100)===28?"ב":"א",february(2096),
    (Date.UTC(2100,2,1)-Date.UTC(2100,1,28))/86400000]);
  const block=Array.from({length:400},(_,i)=>2001+i);
  verify("count-a-four-century-block", [block.filter(y=>y%4===0).length,
    block.filter(y=>y%100===0 && february(y)===28).length,block.filter(y=>february(y)===29).length]);
});

it("enumerates edge-once walks independently of the degree rule", () => {
  function ends(start:string, edges:string[]):string[] {
    if (!edges.length) return [start];
    return edges.flatMap((edge,i)=>edge.includes(start)
      ? ends(edge.replace(start,""),edges.filter((_,j)=>i!==j)) : []);
  }
  const square=["אב","בג","גד","דא","אג"], walk=[..."אבגאדג"];
  const traversed=walk.slice(1).map((b,i)=>[walk[i],b].sort().join(""));
  verify("euler-exhibit-square", [square.filter(e=>e.includes("א")).length,ends("א",square)[0],
    yes(square.every(e=>traversed.includes([...e].sort().join(""))))]);
  const partition=["אב","בג","גא","דה","הו","וד"], linked=[...partition,"גד"];
  const odd=(edges:string[])=>[...new Set(edges.join(""))].filter(v=>edges.filter(e=>e.includes(v)).length%2).length;
  verify("euler-disconnected-rooms", [yes(ends("א",partition).length>0),odd(linked),ends("ד",linked)[0]]);
  const star=["מא","מב","מג","מד"], revised=[...star,"אב"];
  verify("euler-repair-star", [odd(star),odd(revised),ends("ג",revised)[0]]);
});

it("round-trips angular units using integer arc seconds", () => {
  verify("dms-half-or-decimal-thirty", [8+30/60, Math.round(.3*60),30-18]);
  verify("dms-west-sign-audit", [45/60,-(7+45/60)===-7.75?"א":"ב",7+(45-15)/60]);
  const seconds=Math.round((10.225-10)*3600);
  verify("dms-seconds-roundtrip", [Math.floor(seconds/60),seconds%60,seconds]);
});

it("encodes real UTF-8 byte sequences and retains complete code points", () => {
  const bytes=(s:string)=>Buffer.byteLength(s,"utf8");
  verify("utf8-bilingual-label", [bytes("גן"),bytes("גן A7"),bytes("גןA7")]);
  const prefixes=["A","Aש","Aשל","Aשל9"];
  verify("utf8-prefix-not-half-a-letter", [bytes(prefixes[1]),prefixes.filter(s=>bytes(s)<=4).at(-1)!.length,bytes(prefixes[3])]);
  verify("utf8-text-counter-dispute", [bytes("שלום")===8?"ב":"א",bytes("שלום")-bytes("ABCD"),yes("שלום".length===4)]);
});

it("computes EAN weights from the right and tests a missed transposition", () => {
  const sum=(digits:string)=>[...digits].reverse().reduce((v,c,i)=>v+Number(c)*(i%2===0?3:1),0);
  const digit=(n:number)=>(10-n%10)%10;
  const weighted=sum("314000000002"), round="100000000003", a=sum("160000000000"), b=sum("610000000000");
  verify("ean-weight-the-place", [sum("000000000002"),weighted,digit(weighted)]);
  verify("ean-zero-is-a-digit", [sum(round),digit(sum(round)),round.length]);
  verify("ean-swap-that-slips-through", [a,digit(b),yes(digit(a)!==digit(b))]);
});
