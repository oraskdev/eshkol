import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const keys = ["printing","tax","ceiling","floor","imports","noise","training","studios","monopoly","subsidy"];
const slug=(k:string)=>"market-"+k;
const rows=(k:string)=>worksheetTable(slug(k))!.rows;
const read=(name:string)=>JSON.parse(readFileSync("src/lib/learning/"+name+".json","utf8"));
const bank: Record<string,{prompt:string;answer:string;why:string}[]> = read("worksheet-answers");
const results=(k:string)=>bank[slug(k)].map(t=>t.answer);
const check=(k:string,...numbers:number[][])=>{
  expect(results(k).map(s=>(s.match(/-?\d+/g)??[]).map(Number)),k).toEqual(numbers);
};

it("ties four fully answered stages to each standalone academic economics table",()=>{
  const catalog:{slug:string;stages:{level:string;prompt:string}[]}[]=read("worksheet-index");
  const prompts=new Set(), schedules=new Set();
  for(const key of keys){
    const id=slug(key);
    const matches=catalog.filter(s=>s.slug===id);
    expect(matches).toHaveLength(1);
    const [sheet]=matches;
    expect(sheet).toMatchObject({topic:"competitive-market-welfare",band:"אקדמיה",subjects:["כלכלה"]});
    expect(findTeachingSource(id)).toMatchObject({lesson:"competitive-market-welfare",issuer:"האוניברסיטה הפתוחה",title:expect.stringContaining("10131")});
    expect(sheet.stages.map(t=>t.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[id].map(t=>t.prompt)).toEqual(sheet.stages.map(t=>t.prompt));
    schedules.add(JSON.stringify(rows(key)));
    for(const t of bank[id]){
      expect(t.answer.length).toBeGreaterThan(3);
      expect(t.why.length).toBeGreaterThan(35);
      prompts.add(t.prompt);
    }
  }
  expect(prompts.size).toBe(40);
  expect(schedules.size).toBe(10);
  const [,answer]=read("additional-questions")["competitive-market-welfare"];
  expect(answer).toBe((50-35+30-18+35-30)+" שקלים");
});

// Recover both curves independently from the endpoints. Midpoint integration
// over unit strips is exact for these linear curves with integer breakpoints.
const sum=(xs:number[])=>xs.reduce((s,n)=>s+n,0);
function market(k:string){
  const [a,b,c]=rows(k).map(row=>row.map(Number));
  const curve=(col:number)=>(q:number)=>a[col]+(q-a[0])*(c[col]-a[col])/(c[0]-a[0]);
  const v=curve(1),cost=curve(2);
  expect([v(b[0]),cost(b[0])]).toEqual(b.slice(1));
  const qty=Array.from({length:c[0]+1},(_,i)=>i);
  const area=(f:(q:number)=>number,q:number)=>sum(qty.slice(0,q).map(i=>f(i+0.5)));
  const value=(q:number)=>area(v,q),expense=(q:number)=>area(cost,q);
  const at=(gap:number)=>qty.find(q=>v(q)-cost(q)===gap)!;
  const welfare=(q:number)=>value(q)-expense(q);
  return {v,cost,qty,value,expense,at,welfare};
}

it("measures gains from exchange, the tax wedge and the break-even subsidy benefit",()=>{
  const p=market("printing"),q=p.at(0),price=p.v(q);
  check("printing",[p.v(10)-p.cost(10)],[q,price],[p.value(q)-price*q,price*q-p.expense(q)],[p.welfare(q)-p.welfare(12)]);
  const t=market("tax"),old=t.at(0),after=t.at(12),before=t.v(old);
  check("tax",[before,old],[after,t.v(after),t.cost(after)],[t.v(after)-before,before-t.cost(after),12*after],[t.welfare(old)-t.welfare(after)]);
  const s=market("subsidy"),start=s.at(0),end=s.at(-12);
  const loss=s.welfare(start)-s.welfare(end),budget=12*end;
  check("subsidy",[start,s.v(start)],[end,s.v(end),s.cost(end)],[budget-loss,budget],[loss/(end-start)]);
});

it("separates price controls, inefficient rationing and trade distortions",()=>{
  const buyers=rows("ceiling").map(r=>Number(r[1])),sellers=rows("ceiling").map(r=>Number(r[2]));
  const demand=(p:number)=>buyers.filter(v=>v>=p).length,supply=(p:number)=>sellers.filter(v=>v<=p).length;
  const lottery=buyers[2]-sellers[0],misallocation=buyers[0]-buyers[2],missing=buyers[1]-sellers[1];
  check("ceiling",[demand(50),supply(50)],[demand(35)-supply(35)],[lottery,misallocation],[misallocation,missing,misallocation+missing]);
  const f=market("floor"),d=f.qty.find(q=>f.v(q)===70)!,p=f.qty.find(q=>f.cost(q)===70)!,eq=f.at(0);
  check("floor",[d,p],[p-d,70*(p-d)],[eq,f.cost(eq),f.welfare(eq)],[f.value(eq)-f.value(d),f.expense(p)-f.expense(eq),f.welfare(eq)-f.value(d)+f.expense(p)]);
  const i=market("imports");
  const trade=(price:number)=>[i.qty.find(n=>i.v(n)===price)!,i.qty.find(n=>i.cost(n)===price)!];
  const [d0,p0]=trade(40),[d1,p1]=trade(46);
  const production=i.expense(p1)-i.expense(p0)-40*(p1-p0),consumption=i.value(d0)-i.value(d1)-40*(d0-d1);
  check("imports",[d0-p0],[46,p1,d1],[6*(d1-p1)],[production,consumption,production+consumption]);
});

it("optimizes indivisible units by enumerating choices and checks both signs of spillovers",()=>{
  const net=(key:string)=>rows(key).map(r=>Number(r[1])-Number(r[2]));
  const noise=net("noise"),social=noise.map(v=>v-25),units=social.filter(v=>v>0).length;
  expect(units).toBe(2);
  check("noise",noise,[social[0],social[1],-social[2]],[25*units],[sum(social.slice(0,units))-sum(social)]);
  expect(results("noise")[1]).toContain("מינוס 15. שתי משמרות");
  expect(results("noise")[2]).toContain("שתי משמרות");
  const train=net("training"),gains=train.map(v=>v+20);
  const take=(grant:number)=>train.filter(v=>v+grant>0).length;
  expect([take(0),take(15),take(20)]).toEqual([1,2,2]);
  const minimum=Array.from({length:21},(_,i)=>i).find(grant=>take(grant)===2)!;
  expect(results("training")).toEqual(["מפגש אחד",gains[0]+", "+gains[1]+" ומינוס "+(-gains[2])+". שני מפגשים","שני מפגשים ותשלום של "+15*take(15)+" שקלים",minimum+" שקלים למפגש"]);
  const north=rows("studios").map(r=>Number(r[1])),south=rows("studios").map(r=>Number(r[2]));
  const score=(n:number,s:number)=>sum(north.slice(0,n))+sum(south.slice(0,s));
  const best=(slots:number)=>[0,1,2,3].filter(n=>n<=slots && slots-n<=3)
    .map(n=>({n,total:score(n,slots-n)})).sort((x,y)=>y.total-x.total)[0];
  expect([best(3).n,best(4).n]).toEqual([1,2]);
  check("studios",[score(2,0)],[best(3).total],[best(3).total-score(2,1)],[best(4).total-best(3).total-60]);
  expect(results("studios")[2]).toContain("מצפון לדרום");
  expect(results("studios")[3]).toContain("לצפון");
});

it("checks monopoly profit against all listed quantities and the continuous quadratic optimum",()=>{
  const m=market("monopoly"),profit=(n:number)=>m.v(n)*n-m.expense(n);
  const vertex=(m.v(0)-m.cost(0))/(2*(m.v(0)-m.v(1)));
  expect(m.qty.every(q=>profit(q)<=profit(vertex))).toBe(true);
  const efficient=m.at(0);
  check("monopoly",[m.v(20)*20,profit(20)],[vertex,m.v(vertex)],[efficient,m.welfare(efficient)-m.welfare(vertex)],[900-profit(vertex),900-profit(0)]);
});
