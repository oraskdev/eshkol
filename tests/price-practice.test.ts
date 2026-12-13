import { expect,it } from "vitest";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import checks from "../content/completion/price-practice-answers.json";
import sources from "../src/lib/learning/teaching-sources.json";
import lessons from "../src/lib/learning/additional-lessons.json";

const candidates=Array.from({length:501},(_,n)=>n);
const pairs=candidates.slice(0,10).flatMap(i=>candidates.slice(0,10).map(j=>[i,j]));
// Enumerate whole-package combinations and test original prices by applying each promotion forward.
const answers={
  "unit-price-best-buy":[
    2700/6,1400*100/400,9*1000/750,2000/8-2700/12,9*800/600,
    3*22-2*(36-9),2400/(20-4),Math.max(...candidates.filter(n=>n*15<42*10)),
    Math.min(...pairs.filter(([i,j])=>6*i+10*j>=22).map(([i,j])=>10*i+17*j)),
    candidates.find(n=>6*n+14<8*n),Math.abs(6*9-2*28),
    Math.max(...pairs.filter(([i,j])=>12*i+19*j<=80).map(([i,j])=>5*i+8*j)),
  ],
  "reverse-percentage-original-price":[
    candidates.find(n=>n*50===3700),candidates.find(n=>n*90===8100),
    candidates.find(n=>n*75===13500),candidates.find(n=>(84+n)*30===n*100),
    candidates.find(n=>n*60===7200),candidates.find(n=>n*3*80===16800),
    candidates.find(n=>n*75+1500===16500),candidates.find(n=>(n-20)*85===15300),
    candidates.find(n=>n*80*90===1080000),
    candidates.find(n=>n*80===14400)!-candidates.find(n=>n*90===14400)!,
    candidates.find(n=>(n+42)*12===4200),candidates.find(n=>n*80===24000),
  ],
};

it("checks the exact prompts, solutions, ages and curriculum for both shopping lessons",()=>{
  const prompts=new Set<string>();
  for(const slug of Object.keys(answers) as (keyof typeof answers)[]) {
    const tasks=measurementPractice(slug);
    expect(tasks.map(t=>t.answer)).toEqual(answers[slug].map(String));
    expect(checks[slug]).toEqual(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)})));
    expect(lessons.find(r=>r.slug===slug)).toMatchObject({band:"ז׳–ט׳",subject:"מתמטיקה"});
    const grade=slug==="unit-price-best-buy"?8:7;
    expect(sources.find(s=>s.lesson===slug)?.url).toBe("https://curriculum.gov.bc.ca/curriculum/mathematics/"+grade+"/core");
    for(const task of tasks) {
      prompts.add(task.prompt);
      expect(task.why.length).toBeGreaterThan(35);
    }
  }
  expect(prompts.size).toBe(24);
});
