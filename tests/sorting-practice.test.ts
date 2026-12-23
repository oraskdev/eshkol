import { isolateMath } from "../src/lib/learning/math-direction";
import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { traceSort } from "../src/lib/learning/sorting";
import { lessonNeighbours } from "../src/lib/learning/lesson-neighbours";
import { resources } from "../src/lib/learning/catalog";
import reviews from "../content/completion/sorting-practice-answers.json";
import quizzes from "../src/lib/learning/additional-questions.json";

const bubble = "bubble-sort-comparisons-count", selection = "selection-sort-swaps";
const range = (n:number) => Array.from({length:n},(_,i)=>i+1);
const pairs = (n:number) => n*(n-1)/2;
const inversions = (xs:number[]) => xs.reduce((count,x,i)=>count+xs.slice(i+1).filter(y=>x>y).length,0);

// Distinct keys need one fewer exchange per permutation cycle than its length.
function exchanges(xs:number[]) {
  const order = [...xs].sort((a,b)=>a-b);
  const seen = new Set<number>();
  let cycles = 0;
  for (let i=0;i<xs.length;i++) {
    if (seen.has(i)) continue;
    cycles++;
    for(let j=i; !seen.has(j); j=order.indexOf(xs[j])) seen.add(j);
  }
  return xs.length-cycles;
}
function permutations(xs:number[]):number[][] {
  if(!xs.length) return [[]];
  return xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(ys=>[x,...ys]));
}

it("agrees with inversion and cycle counts on all five-card orders",()=>{
  const orders = permutations(range(5));
  expect(orders.length).toBe(120);
  for(const xs of orders) {
    for(const choose of [false,true]) {
      const trace = traceSort(xs,choose);
      expect(trace.at(-1)?.values).toEqual(range(5));
      expect(trace.at(-1)?.swaps).toBe(choose ? exchanges(xs) : inversions(xs));
      if(choose) expect(trace.length).toBe(pairs(5));
      for (const [index,step] of trace.entries()) {
        const previous=trace[index-1]?.values ?? xs;
        const [i,j]=step.compared;
        if(choose) expect(previous[i]).toBe(Math.min(...previous.slice(step.pass-1,j)));
        else expect(j-i).toBe(1);
        const expected=[...previous];
        if(step.swapped){
          const [a,b]=step.swapped;
          expect(previous[a]).toBeGreaterThan(previous[b]);
          [expected[a],expected[b]]=[expected[b],expected[a]];
        }
        expect(step.values).toEqual(expected);
      }
    }
  }
  expect(traceSort(range(5),false)).toHaveLength(4);
  expect(traceSort([4,4,1,2],false).at(-1)?.swaps).toBe(4);
  expect(traceSort([],false)).toEqual([]);
  expect(traceSort([1],true)).toEqual([]);
});

it("checks every exercise and both graded questions independently",()=>{
  const answers=(slug:string)=>measurementPractice(slug).map(t=>t.answer);
  const pass=[6,1,4,2,7];
  const records=pass.filter((x,i)=>x===Math.max(...pass.slice(0,i+1)));
  const first=[3,6,2,5,1];
  const minimum=[6,3,8,1,4];
  const sample = [2,5,1,4,3];
  const clean = [1,3,2,5,4];
  const newCard = [1,2,3,4,5,3];
  const candidates = [7,2,5,1,4];
  const six = [3,2,1,4,6,5];
  expect(answers(bubble)).toEqual([
    8-1, pass.length-records.length, first[3], [2,3,4,5,1].indexOf(1), 9-1,
    inversions(range(6).reverse()), 5+4, pairs(8-2), inversions([4,1,3,2]),
    inversions([4,4,1,2]), range(30).find(n=>pairs(n)-pairs(n-3)===27),pairs(12)-pairs(9),
    [5,1,2,3,4].indexOf(4), pairs(6)-pairs(4), [3,4,5,1,2].indexOf(1)+1-2,
    inversions([18,18]), inversions([4,1,3,2,5])-3,
    Math.max(...sample.slice(0,3))+sample[3], 2*inversions(range(7).reverse()),
    clean.length-1-inversions(clean), inversions([2,3,1])-inversions([2,1,3]),
    pairs(8-3), [9,4,6,2].slice(1)[1], permutations(range(4)).filter(xs=>inversions(xs)===1).length,
    pairs(3)+3*inversions([3,1,2]),inversions(range(6).reverse())-5,
    inversions(newCard),range(20).find(n=>n-1===11),
  ].map(String));
  expect(answers(selection)).toEqual([
    9-1,minimum[0],exchanges([2,5,1,4,3]),4-exchanges([1,4,3,2,5]),pairs(8),
    exchanges(range(10).reverse()),pairs(6-3),range(20).find(n=>pairs(n)===36),
    exchanges([2,3,4,5,6,7,1]),[5,5,1].indexOf(1)+1,pairs(6)-pairs(5),
    inversions([4,3,2,1])-exchanges([4,3,2,1]),
    candidates.filter((v,i)=>v<Math.min(...candidates.slice(0,i))).length-1,
    Math.floor(3/(5-1)),[4,5,1,2,3][1],pairs(12)-pairs(10),exchanges(six)*2,10-(5-1),
    [12,7,7,9].indexOf(7)+1,[1,2,3,5,4].findIndex((n,i)=>n!==i+1)+1,
    pairs(8)-pairs(6),pairs(6)-pairs(4)+3,exchanges([...range(8).slice(1),1]),
    pairs(4)-exchanges([2,4,1,3]),[5,2,4,1,3].sort((a,b)=>a-b).slice(0,2).reduce((a,b)=>a+b),
    [6,2,3,4,5,1].indexOf(1),pairs(9)-8,Math.floor((80-3*pairs(7))/5)
  ].map(String));
  expect(quizzes[selection][1]).toBe(String(pairs(7)));
  expect(quizzes[bubble][1]).toBe([3,7,6,2,8].join(", "));
  expect(traceSort([7,3,8,6,2],false)[3].values).toEqual([3,7,6,2,8]);
  const prompts=new Set<string>();
  for(const [slug,review] of Object.entries(reviews)){
    expect(resources.find(x=>x.slug===slug)).toMatchObject({band:"ז׳–ט׳",subject:"מדעי המחשב"});
    const tasks=measurementPractice(slug);
    expect(tasks).toHaveLength(28);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(56);
});

it("keeps public lessons linked only within a matching age band, language and subject",()=>{
  for (const item of resources) {
    const neighbours=lessonNeighbours(item,resources);
    expect(new Set(neighbours.map(n=>n.slug)).size).toBe(neighbours.length);
    for (const n of neighbours) {
      expect(n.slug).not.toBe(item.slug);
      expect([n.band,n.subject,n.lang??"he"]).toEqual([item.band,item.subject,item.lang??"he"]);
    }
    if(item.band==="גן") expect(neighbours).toEqual([]);
    if(item.slug===bubble) expect(neighbours.map(n=>n.slug)).toContain(selection);
  }
  const lesson=resources[0];
  const peer={...lesson,slug:"peer"};
  expect(lessonNeighbours(lesson,[lesson,peer,{...peer,slug:"other",lang:"ar"}])).toEqual([peer]);
  expect(lessonNeighbours(lesson,[lesson])).toEqual([]);
});

it("keeps ordered card sequences readable in RTL prompts without altering the data",()=>{
  expect(isolateMath("סדרו 6, 1, 4, 2, 7.").replace(/\u00a0/g, " ")).toBe("סדרו \u20666, 1, 4, 2, 7\u2069.");
  expect(isolateMath("7, 3, 8 וגם 3, 7, 8").replace(/\u00a0/g, " ")).toBe("\u20667, 3, 8\u2069 וגם \u20663, 7, 8\u2069");
  expect(isolateMath("1,000, 2,000, 3,000")).toBe("1,000, 2,000, 3,000");
  expect(isolateMath("1, 2/3, 4")).toBe("1, 2/3, 4");
});
