import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = {prompt:string; answer:string; why:string};
type Sheet = {slug:string; topic:string; subjects:string[]; band:string; stages:{level:string;prompt:string}[]};
const load=(file:string)=>JSON.parse(readFileSync("src/lib/learning/worksheet-"+file+".json","utf8"));
const sheets:Sheet[]=load("index");
const answers:Record<string,Task[]>=load("answers");
const names = ["layered-cube-exhibit", "picnic-drink-station", "missing-box-height", "aquarium-fill-line", "stairs-of-unit-blocks", "orchard-crate-packing", "kiln-clay-cutting", "garden-drip-test", "packing-same-volume", "rain-barrel-transfer"];
const pairs=(n:number)=>worksheetTable(names[n])!.rows.map(row=>row.slice(1).map(Number));
const range=(n:number)=>Array.from({length:n+1},(_,i)=>i);
function check(i:number,expected:number[][]) {
  const found=answers[names[i]].map(t=>(t.answer.match(/\d+/g)??[]).map(Number));
  expect(found,names[i]).toEqual(expected);
}

it("matches four different Hebrew tasks per worksheet, a dimension table and a Grade 6 source",()=>{
  expect(findTeachingSource("same-volume-cube-boxes")?.sheets).toEqual(names);
  const prompts = new Set<string>();
  for(const slug of names) {
    const matches=sheets.filter(w=>w.slug===slug);
    expect(matches).toHaveLength(1);
    const w=matches[0];
    expect(w).toMatchObject({topic:"same-volume-cube-boxes",band:"ו",subjects:["מתמטיקה ומדידה"]});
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

const sum = (xs:number[]) => xs.reduce((total,v)=>total+v,0);
const repeat = (units:number, times:number) => sum(Array(times).fill(units));
const fits = (space:number,unit:number) => range(space).filter(i=>i*unit<=space).length-1;

it("counts blocks in layers, including hidden ones, and reconstructs missing heights",()=>{
  const [a,b,c]=pairs(0).map(([width,rows])=>repeat(width,rows));
  expect(a).toBe(c);
  check(0,[[a],[4*b,4*c],[3*a-3],[4*c]]);
  const boxes=pairs(2);
  const heights=boxes.map(([w,total])=>fits(total,w*5));
  const layer=boxes[1][0]*5;
  check(2,[[boxes[0][0]*5],heights.slice(0,2),[heights[2]],[152%layer,layer-152%layer]]);
  expect(heights[2]).toBeGreaterThan(6);
  const stairs=pairs(4);
  const floors=range(Math.max(...stairs.map(r=>r[1]))).slice(1).map(z=>
    sum(stairs.filter(([,h])=>h>=z).map(([width])=>width)));
  const volumes=stairs.map(([width,h])=>repeat(width,h));
  expect(sum(floors)).toBe(sum(volumes));
  check(4,[[floors[0]],volumes,[...floors,sum(volumes)],[sum(floors.map(n=>floors[0]-n))]]);
});

it("tests container sizes, integer servings, water depth and conservation",()=>{
  const pitchers=pairs(1);
  const ml=pitchers.map(([litres])=>repeat(1000,litres));
  const served=pitchers.map(([,cup],i)=>fits(ml[i],cup));
  const cups=fits(sum(ml),250);
  check(1,[ml.slice(0,2),served.slice(0,2),[served[2],ml[2]%pitchers[2][1]],[cups,40-cups,(40-cups)/4]]);
  const tank=pairs(3);
  const slice=repeat(20,10);
  for(const i of [0,1])expect(tank[i][0]*slice+tank[i][1]).toBe(tank[i+1][0]*slice);
  const evening=tank[2][0]+tank[2][1]/slice;
  const room=(20-1-evening)*slice;
  check(3,[[slice],[tank[0][0]*slice,tank[2][0]*slice],[tank[1][0]+tank[1][1]/slice],[room,500-room]]);
  const [a,b,c]=pairs(7).map(([minutes,amount])=>amount/minutes);
  expect(b).toBeGreaterThan(c);
  const filled=repeat(a+c,10);
  check(7,[[a],[b,c],[filled,1000-filled],[range(30).find(t=>15*b+a*t===900)!]]);
  const barrels=pairs(9);
  const space=barrels.map(([cap,n])=>cap-n);
  const [x,y,z]=barrels.map(row=>row[1]);
  const transfer=range(x).find(t=>x-space[2]-t===y+t)!;
  check(9,[space,[x-5,y+5,x+y+z],[space[2],transfer],[32-sum(space)]]);
});

it("packs whole boxes in a fixed orientation and enumerates every feasible base",()=>{
  const cases=pairs(5);
  const counts=cases.map(([l,w])=>[fits(24,l),fits(18,w)]);
  const perLayer=counts.map(([x,y])=>x*y);
  const depth=fits(12,6);
  const [l,w]=cases[2];
  expect(perLayer[2]*depth).toBeLessThan(14);
  expect(14*l*w*6).toBeLessThan(24*18*12);
  check(5,[counts[0],[perLayer[1],perLayer[1]*depth],[perLayer[2]*depth,24%l,18%w],[24*18*12,14*l*w*6]]);
  const cuts=pairs(6).map(([edge,n])=>{
    expect(edge*n).toBe(12);
    return [n,fits(8,edge),fits(4,edge)];
  });
  const qty=cuts.map(([x,y,z])=>x*y*z);
  check(6,[[cuts[0][0]*cuts[0][1],qty[0]],[...cuts[1].slice(1),qty[1]],[qty[2]/2],[qty[1]/qty[2]]]);
  const bases=pairs(8);
  const heights=bases.map(([x,y])=>72/(x*y));
  expect(bases.filter(([x,y],i)=>Math.max(x,y)<=8 && Math.min(x,y)<=4 && heights[i]<=5)).toEqual([bases[1]]);
  const options=range(8).flatMap(x=>range(4).filter(y=>x>=y&&x*y*4===72).map(y=>[x,y]));
  expect(options).toHaveLength(1);
  check(8,[[bases[0][0]*bases[0][1]],heights,[heights[1]],options[0]]);
});
