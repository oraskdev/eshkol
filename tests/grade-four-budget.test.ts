import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Task = {prompt:string; answer:string; why:string};
type Sheet = {slug:string; topic:string; subjects:string[]; band:string; stages:{level:string;prompt:string}[]};
const load=(file:string)=>JSON.parse(readFileSync("src/lib/learning/worksheet-"+file+".json","utf8"));
const sheets:Sheet[]=load("index");
const answers:Record<string,Task[]>=load("answers");
const names = [
  "class-kiosk-change","reserve-first-week","fair-savings-calendar","bundle-price-choice",
  "market-half-shekel","borrow-or-buy-stage","lost-ledger-line","repair-kit-share",
  "donation-match-limit","rainy-day-deposit"
];
const costs=(n:number)=>worksheetTable(names[n])!.rows.map(row=>Number(row[2]));
const pairs=(n:number)=>worksheetTable(names[n])!.rows.map(row=>row.slice(1).map(Number));
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const range=(n:number)=>Array.from({length:n+1},(_,i)=>i);
function check(i:number,expected:number[][]) {
  const found=answers[names[i]].map(t=>(t.answer.match(/\d+/g)??[]).map(Number));
  expect(found,names[i]).toEqual(expected);
}

it("matches four different Hebrew tasks per budget, a price table and a Grade 4 source",()=>{
  expect(findTeachingSource("class-fair-budget")?.sheets).toEqual(names);
  expect(resources.find(r=>r.slug==="class-fair-budget")).toMatchObject({band:"ד",subject:"אוריינות פיננסית"});
  expect(sheets.find(s=>s.slug==="hundreds-change")).toMatchObject({topic:"pocket-money-savings-goal",band:"ד׳–ו׳",subjects:["אוריינות פיננסית"]});
  const prompts = new Set<string>();
  for(const slug of names) {
    expect(findTeachingSource(slug)?.lesson).toBe("class-fair-budget");
    expect(measurementRevisions["/worksheets/"+slug]).toBe("2026-12-29");
    const matches=sheets.filter(w=>w.slug===slug);
    expect(matches).toHaveLength(1);
    const w=matches[0];
    expect(w).toMatchObject({topic:"class-fair-budget",band:"ד",subjects:["אוריינות פיננסית"]});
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

it("reconstructs the receipt, solves for minimum coins, tests both discounts and counts deposit weeks",()=>{
  const lines=pairs(0).map(([qty,price])=>qty*price);
  const total=sum(lines), change=50-total;
  const choices=range(10).flatMap(f=>range(10).filter(t=>5*f+2*t===change).map(t=>[f,t,f+t]));
  check(0,[[lines[0]],[total,change],[change-10-5-2,50-lines[0]-lines[1]],choices.sort((a,b)=>a[2]-b[2])[0]]);
  const [rides,books,club]=costs(1);
  const available=80-18, balance=available-rides-books, short=club+5-balance;
  check(1,[[available],[balance],[short],[]]);
  expect([4,2].map(d=>d-short)).toEqual([1,-1]);
  expect(answers[names[1]][3].answer).toContain("המחברות בלבד. יישאר שקל אחד");
  const deposits=costs(2), saved=13+sum(deposits), gap=65-saved;
  const extra=range(12).find(n=>n*6>=gap)!;
  check(2,[[13+deposits[0]],[saved,gap,gap-deposits[1]],[3+extra,extra*6-gap],[Math.ceil(gap/2)]]);
});

it("enumerates bundles, exact payments in half shekels and crossing prices for repeated shows",()=>{
  const [[a,x],[b,y],[c,z]]=pairs(3);
  const all=range(11).flatMap(i=>range(3).flatMap(j=>range(2).filter(k=>a*i+b*j+c*k>=11).map(k=>[i,j,k,x*i+y*j+z*k])));
  const cheapest=Math.min(...all.map(v=>v[3]));
  expect(all.filter(v=>v[3]===cheapest)).toEqual([[0,1,1,28]]);
  check(3,[[11*x],[2*y-z],[y+z,Math.min(...all.filter(([i,j,k])=>!k && i*a+j*b===11).map(v=>v[3]))],[cheapest]]);
  const [bread,apple,cup]=costs(4).map(v=>2*v);
  const basket=bread+apple+cup, change=40-basket-apple;
  expect(change%2).toBe(1);
  expect(answers[names[4]][2].answer).toContain("וחצי");
  expect(bread + apple - change).toBe(1); // one half-shekel short
  expect(answers[names[4]][2].answer).toContain("חסר חצי שקל");
  expect(range(4).some(i=>i>0&&range(4).some(j=>j>0&&i*bread+j*apple===20))).toBe(false);
  expect(answers[names[4]][3].answer).toBe("אי אפשר");
  check(4,[[bread],[basket/2],[Math.floor(change/2)],[]]);
  const fees=(n:number)=>pairs(5).map(([base,each])=>base+each*n);
  expect(fees(4)).toEqual([36,28,32]);
  expect(Math.min(...fees(5))-31).toBe(1);
  expect(answers[names[5]][2].answer).toContain("בתוספת שקל אחד");
  expect(fees(5)[1]).toBe(fees(5)[2]);
  const win=range(12).find(n=>fees(n)[2]<Math.min(...fees(n).slice(0,2)))!;
  check(5,[[fees(2)[0]],[fees(3)[1],fees(3)[0]-fees(3)[1]],[31-fees(4)[1]],[win]]);
});

it("balances the ledger, transfers and capped donations, then simulates refundable deposits",()=>{
  const [[a,b],[c],[d,e]]=pairs(6);
  const sunday=40+a-b,monday=36+e-d;
  expect(36-24).toBe(e);
  check(6,[[sunday],[monday],[sunday+c-monday,sunday+c+d-e],[e]]);
  const pay=costs(7),total=sum(pay),sizes=pairs(7).map(v=>v[0]),each=total/sum(sizes);
  const due=sizes.map(s=>s*each),refund=pay.map((v,i)=>v-due[i]);
  expect(sum(refund)).toBe(0);
  check(7,[[total],[total/3-pay[2],(total/3-pay[2])/2],[each,...due],refund.filter(v=>v>0)]);
  const funds=costs(8), bonus=(n:number)=>Math.min(6,Math.floor(n/4));
  const reward=sum(funds.map(bonus)), alt=sum([funds[0],funds[1]+5,funds[2]-5].map(bonus));
  check(8,[[bonus(funds[0])],[bonus(funds[1]),funds[1]%4,1+bonus(funds[1]+1)-bonus(funds[1])],[sum(funds)+reward],[alt-reward]]);
  const games=pairs(9),upfront=games.map(sum);
  expect(upfront).toEqual([20,18,27]);
  expect(answers[names[9]][1].answer).toContain("המבוך זול ביותר");
  const play=(order:number[])=>order.reduce((money,i)=>money<upfront[i]?-1:money-games[i][0],30);
  expect(play([0,1,2])).toBe(-1);
  expect(play([1,0,2])).toBe(-1);
  check(9,[[upfront[0],games[0][1]],[],[40-upfront[0]-upfront[1],40-games[0][0]-games[1][0]],[play([2,0,1])]]);
});

it("ties all forty current decisions and solutions to the reviewed Grade 4 print files", async () => {
  const { workedTaskDigest } = await import("../src/lib/editorial/verified-worksheet-tasks");
  const { default: reviews } = await import("../content/completion/verified-worksheet-tasks.json");
  const receipt = "grade-four-budget-print-2026-12-29.json";
  const print = JSON.parse(readFileSync("content/completion/" + receipt, "utf8"));
  const worksheets = Object.fromEntries(names.map(name => [name, answers[name].map(workedTaskDigest)]));
  expect(print.worksheets).toEqual(worksheets);
  expect(reviews.find(r => r.receipt === receipt)).toEqual({ receipt, release: print.release, worksheets });
  expect(print.signedPDFs.map((pdf: {slug: string}) => pdf.slug)).toEqual(names);
});
