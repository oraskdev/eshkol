import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable, symbolDescription } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const read = (key:string) => JSON.parse(readFileSync("src/lib/learning/worksheet-"+key+".json","utf8"));
const index: {slug:string; topic:string; subjects:string[]; band:string; stages:{prompt:string;level:string}[]}[] = read("index");
const answers: Record<string,{prompt:string;answer:string;why:string}[]> = read("answers");
const source=findTeachingSource("pictogram-legend")!;
const sum=(xs:number[])=>xs.reduce((s,n)=>s+n,0);
const range=(max:number)=>Array.from({length:max+1},(_,i)=>i);
function values(key:string, units:number|number[]) {
  const chart=worksheetTable(key)!;
  return chart.rows.map(([,icons,label],i)=>{
    const marks=icons.split(" ");
    expect(marks.every(x=>x==="●"||x==="◑")).toBe(true);
    const n=sum(marks.map(v=>v==="●"?1:0.5));
    expect(label).toBe(Math.floor(n)+(n%1?" וחצי":""));
    expect(symbolDescription(icons)).toBe(Math.floor(n)+" עיגולים מלאים"+(n%1?" וחצי עיגול":""));
    return n*(typeof units==="number"?units:units[i]);
  });
}
function check(slug:string, units:number|number[], calc:(v:number[])=>number[][]) {
  const expected=calc(values(slug,units));
  const rows=answers[slug];
  expect(rows.map(t=>(t.answer.match(/\d+/g)??[]).map(Number)),slug).toEqual(expected);
}

it("binds the ten charts, age group and four level-specific prompts to the reviewed solutions",()=>{
  expect(new Set(source.sheets).size).toBe(10);
  const prompts=new Set<string>();
  for(const k of source.sheets) {
    const [ws]=index.filter(w=>w.slug===k);
    expect(ws).toMatchObject({topic:"pictogram-legend",band:"ד",subjects:["חשבון וקריאת נתונים"]});
    expect(ws.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(ws.stages.map(s=>s.prompt)).toEqual(answers[k].map(t=>t.prompt));
    for(const t of answers[k]) {
      expect(t.why.trim().length).toBeGreaterThan(25);
      prompts.add(t.prompt);
    }
  }
  expect(prompts.size).toBe(40);
});

it("decodes the charts, inverts legends and verifies capacity and change calculations",()=>{
  check("library-returns-pictogram",4,([a,b,c])=>[[b],[b-a],[a+b-30],[(60-a-b-c)/4,60-a-b-c]]);
  check("orchard-half-baskets",6,([a,b,c])=>[[6/2,a],[c-b],[(a+b+c)/8],[3*6/2,c-a]]);
  const key=15/values("club-vote-missing-key",1)[0];
  check("club-vote-missing-key",key,([a,b,c])=>[[key],[b+c],[a-c],range(b).filter(n=>b-n===a&&c+n===a)]);
  check("garden-signs-rescale",2,([a,b,c])=>[[a],[a-b],[Math.floor(a/4),Math.floor(b/4),Math.floor(c/4)],[2,3].filter(u=>[a,b,c].every(n=>n%u===0))]);
  check("festival-ticket-correction",10,([a,b,c])=>[[a,a-10],[],[(a-10+b+c)/7],[a+b+c,a+b+c-10]]);
  expect(values("festival-ticket-correction",10)[0]-10).toBe(values("festival-ticket-correction",10)[1]);
  check("recycling-weigh-in",8,([a,b,c])=>[[a],[b-c],[100-a-b-c],[4]]);
  expect(values("recycling-weigh-in",8)).toEqual([28,40,28]);
  expect(values("recycling-weigh-in",8).every(x=>x%4===0)).toBe(true);
  check("bus-pictogram-capacity",3,([a,b,c])=>{
    const target=(a+b+c)/3;
    expect([a,b,c].filter(n=>n+8<=24)).toEqual([c]);
    return [[a,24-a],[b-c],[24-c-8],[target-c,b-target]];
  });
  check("bakery-trays-two-keys",[6,4,6,4],([a,b,c,d])=>{
    expect(c).toBe(d);
    const total=a+b+c+d;
    return [[a,b],[c],[total,Math.floor(total/5),total%5],[(a+c)/2,(b+d)/2]];
  });
  check("bird-count-repeated-visits",5,([a,b,c])=>{
    expect(a+c).toBe(b);
    expect([a,b,c]).toEqual([10,10*2+5,5+5*2]);
    return [[a],[a+c],[(a+b+c)/10],[a+b+c,(a+b+c)/5]];
  });
});

it("enumerates every feasible route including repeated trails",()=>{
  check("park-trail-symbols",4,([a,b,c])=>{
    const solutions=range(3).flatMap(x=>range(2).flatMap(y=>range(1).filter(z=>a*x+b*y+c*z===32).map(z=>[x,y,z])));
    expect(solutions).toEqual([[0,2,0],[1,0,1]]);
    return [[a,b],[a+b-c],[35-Math.max(...[a+b,b+c,c+a].filter(t=>t<=35))],[solutions.length]];
  });
});
