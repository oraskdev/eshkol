import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = {prompt:string; answer:string; why:string};
type Sheet = {slug:string; topic:string; subjects:string[]; band:string; stages:{level:string;prompt:string}[]};
const load=(file:string)=>JSON.parse(readFileSync("src/lib/learning/worksheet-"+file+".json","utf8"));
const sheets:Sheet[]=load("index");
const answers:Record<string,Task[]>=load("answers");
const names = ["studio-light-pairs", "library-display-draw", "rover-distance-draw", "garden-seed-trays", "paired-spinner-sums", "relay-order-lottery", "museum-audio-choices", "tile-bag-protocol", "fairness-of-two-wheels", "weather-station-simulation"];
const pairs=(n:number)=>worksheetTable(names[n])!.rows.map(row=>row.slice(1).map(Number));

function check(i:number,expected:number[][]) {
  const found=answers[names[i]].map(t=>(t.answer.match(/\d+/g)??[]).map(Number));
  expect(found,names[i]).toEqual(expected);
}

it("matches four different Hebrew tasks per worksheet, a sample-space table and a probability source",()=>{
  expect(findTeachingSource("dice-events")?.sheets).toEqual(expect.arrayContaining(names));
  const prompts = new Set<string>();
  for(const slug of names) {
    const matches=sheets.filter(w=>w.slug===slug);
    expect(matches).toHaveLength(1);
    const w=matches[0];
    expect(w).toMatchObject({topic:"dice-events",band:"ט",subjects:["הסתברות"]});
    expect(w.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(w.stages.map(s=>s.prompt)).toEqual(answers[slug].map(t=>t.prompt));
    for(const t of answers[slug]) {
      expect(t.why.length).toBeGreaterThan(25);
      prompts.add(t.prompt);
    }
    const chart=worksheetTable(slug)!;
    expect(chart.rows).toHaveLength(3);
    expect(chart.headers).toHaveLength(3);
    expect(chart.rows.every(row=>row.length===3 && row.every(Boolean))).toBe(true);
  }
  expect(prompts.size).toBe(40);
});

// Enumerate physical objects by index, even when two of them share a label.
// The input counts come directly from the printable, not from its answer key.
const expand = (i:number,col=0) => pairs(i).flatMap((row,j)=>Array<number>(row[col]).fill(j));
const product = (left:number[],right:number[],replace=true) =>
  left.flatMap((a,i)=>right.flatMap((b,j)=>replace || i!==j ? [[a,b]] : []));
const draw = (items:number[],replace=false) => product(items,items,replace);
const same = ([a,b]:number[])=>a===b;
const different = ([a,b]:number[])=>a!==b;
const count = (rows:number[][],a:number,b:number)=>rows.filter(([x,y])=>x===a && y===b).length;
const sums = (i:number)=>product(pairs(i).map(r=>r[0]),pairs(i).map(r=>r[1])).map(([a,b])=>a+b);
const at = (xs:number[],n:number)=>xs.filter(x=>x===n).length;

it("counts physical tickets, books and possible final positions",()=>{
  const lights=expand(0), back=draw(lights,true), out=draw(lights);
  check(0,[[back.length],[count(back,0,0),back.length],[back.filter(different).length,back.length],[out.filter(different).length,out.length]]);
  expect(out.filter(different).length/out.length).toBeGreaterThan(back.filter(different).length/back.length);
  const books=draw(expand(1)),poetry=expand(1).filter((_,i)=>i!==expand(1).indexOf(2));
  check(1,[[poetry.length,at(poetry,2)],[count(books,0,1),books.length],
    [count(books,0,1)+count(books,1,0),books.length],[books.filter(different).length,books.filter(same).length]]);
  const cards=expand(2).map(v=>1-v);
  const finish=(deck:number[])=>draw(deck,true).map(([x,y])=>x+y);
  const before=finish(cards),after=finish([-1,...cards.slice(1)]);
  expect(at(before,0)).toBe(at(after,0));
  check(2,[[before.length,count(draw(cards,true),0,0)],[at(before,0),before.length],
    [before.filter(v=>v>0).length,before.length],[after.filter(v=>v>0).length,after.length]]);
});

it("distinguishes intersection from union and counts ordered and unordered results",()=>{
  const north=expand(3),south=expand(3,1), trays=product(north,south),both=count(trays,0,0);
  check(3,[[north.length,south.length,trays.length],[both,trays.length],
    [trays.filter(x=>x.includes(0)).length,trays.length],[both,trays.filter(x=>at(x,0)===1).length,trays.length]]);
  const values=sums(4),six=product(pairs(4).map(r=>r[0]),pairs(4).map(r=>r[1])).filter(([x,y])=>x+y===6);
  expect(at(values,5)).toBe(at(values,9));
  check(4,[[Math.min(...values),Math.max(...values),values.length],[six.length,...six.flat()],
    [values.filter(v=>v>6).length,values.length],[at(values,5),values.length]]);
  const runners=expand(5),ordered=draw(runners);
  const teams=draw(runners.map((_,i)=>i)).filter(([a,b])=>a<b);
  expect(worksheetTable(names[5])!.rows.map(r=>r[2].split(", ").length)).toEqual(pairs(5).map(r=>r[0]));
  check(5,[[count(ordered,0,0)],[count(draw(runners.map((_,i)=>i)),2,0),ordered.length],
    [ordered.filter(x=>x.includes(1)).length,ordered.length],
    [teams.length,teams.filter(x=>x.every(j=>runners[j]===2)).length,teams.length]]);
});

it("replays the museum cutoff, tile protocol, fair rule and rainfall sample",()=>{
  const times=sums(6),onTime=times.filter(t=>t<=6).length;
  const reduced=product(pairs(6).map(r=>r[0]),pairs(6).map(r=>Math.min(4,r[1]))).filter(([a,b])=>a+b<=6);
  expect(reduced.length).toBe(onTime);
  check(6,[[times.length,Math.min(...times)],[onTime,times.length],[90*onTime/times.length],[reduced.length,times.length]]);
  const tiles=expand(7), withReturn=draw(tiles,true),without=draw(tiles);
  expect(count(without,2,2)).toBe(0);
  for (const method of [withReturn,without]) expect(count(method,0,1)).toBeGreaterThan(0);
  check(7,[[withReturn.length,without.length],[count(withReturn,2,2),withReturn.length],
    [withReturn.filter(same).length,withReturn.length,without.filter(same).length,without.length],[]]);
  const first=expand(8),second=expand(8,1),cells=product(first,second),sun=cells.filter(same).length;
  const add=count(cells,0,2)+count(cells,2,0);
  expect(sun+add).toBe(cells.length/2);
  check(8,[[at(first,0),first.length,at(second,0),second.length],[sun,cells.length],
    [32*(cells.length-2*sun)/cells.length],[add]]);
  const observed=pairs(9).map(r=>r[0]),total=observed.reduce((a,b)=>a+b,0);
  const rain=draw([0,0,0,1],true).map(([a,b])=>a+b);
  const one=total*at(rain,1)/rain.length,two=total*at(rain,2)/rain.length;
  check(9,[[total,observed[2],total],[at(rain,1),rain.length],[one,observed[1],one-observed[1]],[two,observed[2]-two]]);
});
