import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import lessons from "../src/lib/learning/additional-lessons.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import tasks from "../src/lib/learning/imaging-practice.json";
import checks from "../content/completion/imaging-practice-answers.json";

const inches = (px:number, ppi:number) => px/ppi;
const percent = (part:number,total:number) => part*100/total;

it("checks print area, margins, density constraints and integer packing", ()=>{
  const k="pixel-density-print-size";
  const fitting = Array.from({length:400},(_,i)=>i+1)
    .find(ppi=>inches(2400,ppi)<=8 && inches(1200,ppi)<=6);
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    inches(1500,300),1680/7,11*180,inches(1800,200)*inches(1200,200),
    inches(2100-2*150,300),960/(10.16/2.54),
    inches(2700,150)-inches(2700,300),(12-2)*250,fitting,
    Math.floor(14*240/600),Math.floor(1700/220),inches(900,150)**2/inches(900,300)**2,
  ]);
  expect(quizzes[k][1]).toBe(inches(3600,300)+" × "+inches(2400,300)+" אינץ׳");
  expect(1800/(15/2.54)).toBeCloseTo(304.8);
  expect(1200/(10/2.54)).toBeCloseTo(304.8);
  expect(inches(1800,300)*2.54).toBeCloseTo(15.24);
  expect(inches(1200,300)*2.54).toBeCloseTo(10.16);
});

it("checks storage, archive constraints, successive compression and preserved values", ()=>{
  const k="lossy-vs-lossless-files";
  const files=[{kb:190,exact:false},{kb:460,exact:true},{kb:410,exact:true}];
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    320*200*3,900-540,percent(600,2400),100-percent(300,800),84*5,
    8*750+8*125,Math.floor((2000-140)/300),Math.min(...files.filter(f=>f.exact).map(f=>f.kb)),
    percent(369-360,360),4*500/2+2*300,1000*.8*.75,96-80,
  ]);
  expect(quizzes[k][1]).toBe("האיכות עלולה להישחק בהדרגה בגלל דחיסה חוזרת עם אובדן");
  expect(180).toBeLessThanOrEqual(240);
  expect(100-percent(720+180,1200)).toBe(25);
  expect(1200+720+180).toBe(2100);
});

it("matches 24 reviewed tasks to their source lessons and age band", ()=>{
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(24);
  for (const slug of Object.keys(tasks) as (keyof typeof tasks)[]) {
    expect(lessons.filter(l=>l.slug===slug)).toMatchObject([{subject:"מדעי המחשב",band:"ז׳–ט׳"}]);
    expect(checks[slug]).toEqual(tasks[slug].map(({prompt,answer,why})=>({
      answer,sha256:createHash("sha256").update(JSON.stringify([prompt,answer,why])).digest("hex"),
    })));
  }
});
