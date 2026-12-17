import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import { mosaic } from "../src/lib/learning/mosaic-lab";
import checks from "../content/completion/mosaic-practice-answers.json";

it("checks every figure by its coordinates and proves every challenge reachable", () => {
  for(const triangle of [false,true]){
    const reachable = new Set<number>();
    for(let x=triangle?1:0;x<=(triangle?7:3);x++) for(let y=1;y<=(triangle?5:6);y++){
      const {area,solved}=mosaic(triangle,x,y);
      expect(area).toBe(triangle ? (48-x*y)/2 : 6*y);
      solved.forEach((ok,i)=>{if(ok) reachable.add(i);});
    }
    expect(reachable.size).toBe(3);
  }
});
it("verifies all answers by determinant, perimeter and inverse area, keeping solutions out of prompts",()=>{
  const prompts=new Set<string>();
  for(const [slug,rows] of Object.entries(checks)){
    const tasks=measurementPractice(slug);
    const visible=practicePrompts(slug);
    expect(tasks).toHaveLength(24);
    rows.forEach(({model,answer,target,sha256},i)=>{
      const t=tasks[i], [a,b,x,y]=model, n=Number(answer);
      expect(t.answer).toEqual(answer);
      expect(workedTaskDigest(t)).toBe(sha256);
      expect(visible[i]).toEqual({prompt:t.prompt,hint:expect.any(String)});
      prompts.add(t.prompt);
      if(target==="triangle") expect(2*n).toBe(a*b-x*y);
      else if(target==="perimeterBase") expect(2*(b+n)).toBe(a);
      else if(target==="height") expect(n*a).toBe(b);
      else if(target==="base") expect(n*b).toBe(a);
      else expect(n).toBe(a*b);
    });
  }
  expect(prompts.size).toBe(48);
});
