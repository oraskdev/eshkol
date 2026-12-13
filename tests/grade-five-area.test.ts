import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = {prompt:string; answer:string; why:string};
type Sheet = {slug:string; topic:string; subjects:string[]; band:string; stages:{level:string;prompt:string}[]};
const load=(file:string)=>JSON.parse(readFileSync("src/lib/learning/worksheet-"+file+".json","utf8"));
const sheets:Sheet[]=load("index");
const answers:Record<string,Task[]>=load("answers");
const names = ["seedbed-fence-plans", "rug-edging-roll", "courtyard-wall-edge", "mosaic-scale-trial", "stage-join-seams", "frame-opening-audit", "torn-blueprint-dimensions", "notch-at-the-edge", "walkway-around-pool", "exhibit-panel-contract"];
const pairs=(n:number)=>worksheetTable(names[n])!.rows.map(row=>row.slice(1).map(Number));
const range=(n:number)=>Array.from({length:n+1},(_,i)=>i);
function check(i:number,expected:number[][]) {
  const found=answers[names[i]].map(t=>(t.answer.match(/\d+/g)??[]).map(Number));
  expect(found,names[i]).toEqual(expected);
}

it("matches four different Hebrew tasks per design, a dimension table and a Grade 5 source",()=>{
  expect(findTeachingSource("rectangle-fixed-perimeter")?.sheets).toEqual(names);
  const prompts = new Set<string>();
  for(const slug of names) {
    const matches=sheets.filter(w=>w.slug===slug);
    expect(matches).toHaveLength(1);
    const w=matches[0];
    expect(w).toMatchObject({topic:"rectangle-fixed-perimeter",band:"ה",subjects:["מתמטיקה ומדידה"]});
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

// Count occupied unit squares and exposed edges rather than relying on the
// worked formulas for the cutouts, borders and composite shapes.
function grid([w,h]:number[],inside=(x:number,y:number)=>true) {
  const cells=new Set<string>();
  for(let x=0;x<w;x++) for(let y=0;y<h;y++) if(inside(x,y)) cells.add(x+","+y);
  let perimeter=0;
  for(const key of cells) {
    const [x,y]=key.split(",").map(Number);
    for(const [i,j] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
      if(!cells.has(i+","+j)) perimeter++;
    }
  }
  return {area:cells.size,perimeter};
}
const rectangles=(side:number)=>range(side).slice(1).flatMap(w=>
  range(w).slice(1).map(h=>({w,h,...grid([w,h])})));
const dimensions=(i:number)=>pairs(i).map(r=>grid(r));

it("searches integer design spaces, includes rotations once and prices only uncovered edges",()=>{
  const [n,d,t]=dimensions(0);
  const best=Math.max(...rectangles(12).filter(r=>r.perimeter===24).map(r=>r.area));
  expect(t.area*2).toBe(70);
  check(0,[[n.perimeter,n.area],[d.area-n.area],[t.area],[Math.sqrt(best),best]]);
  const [thin,mid,sq]=dimensions(1);
  expect([thin.area,mid.area,sq.area]).toEqual([36,36,36]);
  const long=rectangles(36).filter(r=>r.area===thin.area&&r.perimeter>40);
  expect(long).toHaveLength(1);
  check(1,[[thin.area],[thin.perimeter-sq.perimeter],[28-mid.perimeter,28-sq.perimeter],
    [long[0].h,long[0].w,long[0].perimeter]]);
  const [a,b,c]=dimensions(2);
  const lengths=pairs(2).map(([x,y])=>x+2*y);
  expect(lengths).toEqual([20,20,20]);
  const front=lengths[0]-2*3;
  check(2,[[a.perimeter,lengths[0]],[lengths[1],b.area,c.area],[front,grid([front,3]).area],
    [c.perimeter-6,c.perimeter-6-lengths[2]]]);
});

it("counts tilings, shared seams, frame openings and reconstructed rooms",()=>{
  const board=grid([120,60]);
  const [blue,green,yellow]=pairs(3).map(([side,pack])=>{
    const qty=board.area/grid([side,side]).area;
    return {cols:120/side,rows:60/side,qty,boxes:Math.ceil(qty/pack),pack};
  });
  check(3,[[board.area,board.perimeter],[blue.cols,blue.rows,blue.qty],
    [green.boxes,green.boxes*green.pack-green.qty],[yellow.qty,yellow.qty/blue.qty,board.perimeter]]);
  const [a,b,c]=dimensions(4);
  const [[x,y],[z],[w,h]]=pairs(4);
  const ab=grid([x+z,y]),ac=grid([x,y+h]);
  const short=grid([x+w,y],(i,j)=>i<x||j<h);
  expect([ab.area,ac.area,short.area]).toEqual([a.area+b.area,a.area+c.area,a.area+c.area]);
  check(4,[[a.area,a.perimeter],[x+z,y,ab.area],[ab.perimeter,a.perimeter+b.perimeter-ab.perimeter],
    [w,short.perimeter-ac.perimeter,ac.area]]);
  const frames=dimensions(5);
  const holes=pairs(5).map(([i,j])=>[i-4,j-4]);
  const [sea,forest,desert]=holes.map(r=>grid(r));
  expect(forest.perimeter).toEqual(desert.perimeter);
  expect(forest.area).not.toBe(desert.area);
  check(5,[[frames[0].area,frames[0].perimeter],holes[0],[frames[1].area-forest.area],[forest.perimeter]]);
  const [dance,art,music]=pairs(6).map(([i,s])=>rectangles(i).find(r=>r.w===i&&r.area===s)!);
  expect(dance.perimeter).toBe(art.perimeter);
  check(6,[[dance.h,dance.area],[art.h,art.perimeter],[music.perimeter-2],[dance.perimeter,dance.area-art.area]]);
  expect(sea.area).toBe(48);
});

it("traces notches and pool borders and verifies the constrained maximum",()=>{
  const base=grid([12,8]);
  const [corner,middle,deep]=pairs(7).map(([w,h],i)=>{
    const start=i===0?0:4;
    return grid([12,8],(x,y)=>x<start||x>=start+w||y>=h);
  });
  expect([corner.area,middle.area,deep.area]).toEqual([90,90,90]);
  check(7,[[base.area,base.perimeter],[corner.area],[corner.perimeter,middle.perimeter],
    [deep.perimeter,deep.perimeter-middle.perimeter]]);
  const pools=dimensions(8),outside=pairs(8).map(r=>r.map(n=>n+2));
  const [fish,lotus,reeds]=outside.map(([w,h])=>grid([w,h],(x,y)=>!x||!y||x===w-1||y===h-1).area);
  check(8,[[pools[0].perimeter],[...outside[0],fish],[lotus],[reeds-pools[2].perimeter,reeds]]);
  const [a,b,c]=dimensions(9);
  const allowed=rectangles(13).filter(r=>r.perimeter<=26&&r.area>=40);
  const max=Math.max(...allowed.map(r=>r.area));
  expect(c.area).toBe(max);
  expect(b.area).toBe(a.area);
  check(9,[[a.area],[a.perimeter,b.perimeter],[c.area-b.area],[max]]);
});
