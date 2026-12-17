import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import { chanceText, distribution } from "../src/lib/learning/chance-lab";
import checks from "../content/completion/chance-practice-answers.json";

// Independent oracle. Enumerate every ordered outcome, using integer
// weights before the division, rather than updating a probability table.
function sequences(n: number, wins: number, sides: number, accepts: (hits: number) => boolean) {
  let numerator = 0;
  for (let mask = 0; mask < 2 ** n; mask++) {
    const hits = mask.toString(2).replaceAll("0","").length;
    if (accepts(hits)) numerator += wins ** hits * (sides - wins) ** (n - hits);
  }
  return numerator / sides ** n;
}

it("matches all 63 wheel settings for every count and tail", () => {
  for(let n=2;n<=8;n++) for(let w=1;w<=9;w++) {
    const weights=distribution(n,w/10);
    expect(weights).toHaveLength(n+1);
    weights.forEach((p,i)=>{
      expect(p).toBeCloseTo(sequences(n,w,10,h=>h===i),12);
      expect(weights.slice(i).reduce((a,b)=>a+b)).toBeCloseTo(sequences(n,w,10,h=>h>=i),12);
    });
  }
  expect(chanceText(0.00000001)).toBe("<0.01%");
  expect(chanceText(0.99999999)).toBe(">99.99%");
  expect(chanceText(1-Number.EPSILON)).toBe("100%");
  expect(chanceText(0)).toBe("0%");
});

it("checks the 48 printed answers, including dependent and conditional examples", () => {
  const any = (n:number,w:number,s=10) => sequences(n,w,s,h=>h>0);
  const count = (n:number,k:number) => sequences(n,1,2,h=>h===k)*2**n;
  const minimum = (w:number, target:number) => Array.from({length:10},(_,i)=>i+1).find(n=>any(n,w)>=target)!;
  const first = [
    any(3,1,2),any(2,8),1-0.4*0.3,any(4,1),any(3,1,4),any(2,2,5),1-3/5*2/4,1-0.06/0.2,1-Math.cbrt(0.008),
    minimum(5,0.9),minimum(2,0.5),any(5,1),0.5+0.4-0.3,0.9*0.8,1-0.1*0.2*0.5,
    any(3,7)-any(2,7),(1-Math.sqrt(1-0.84))**2,any(3,6,8),1-3/4*2/3,any(3,6),any(2,5),
    any(2,95,100)-0.95,any(4,5),any(3,4),
  ];
  const exact = (n:number,w:number,k:number,s=10) => sequences(n,w,s,h=>h===k);
  const second = [
    exact(4,5,2),exact(7,5,5),exact(3,2,1),exact(3,6,2),exact(4,3,4,4),exact(6,5,0),exact(4,1,2),
    exact(5,8,4),exact(6,5,3),count(5,2),count(7,3),0.4*0.6*0.4,exact(3,4,2),sequences(4,5,10,h=>h>=2),
    sequences(3,3,10,h=>h<=1),sequences(4,2,10,h=>h>=2),sequences(5,5,10,h=>h===2||h===3),
    exact(3,1,2,4),exact(4,1,1,5),2*Math.sqrt(0.36)*(1-Math.sqrt(0.36)),count(10,1),exact(5,2,2),
    exact(4,3,3),Number((exact(3,5,1)/any(3,5)).toFixed(6)),
  ];
  const unique = new Set<string>();
  for (const [slug, expected] of [["independent-events-at-least-one",first],["binomial-probability-exactly-k",second]] as const) {
    const tasks = measurementPractice(slug);
    expect(tasks.map(t=>t.answer)).toEqual(expected.map(x=>String(Number(x.toFixed(10)))));
    expect(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)}))).toEqual(checks[slug]);
    expect(practicePrompts(slug)).toEqual(tasks.map(t=>({prompt:t.prompt,hint:"hint" in t ? t.hint : ""})));
    for (const t of tasks) unique.add(t.prompt);
  }
  expect(unique.size).toBe(48);
});
