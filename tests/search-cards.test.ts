import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import { nextCard, narrow, searchDecks, type SearchMode } from "../src/lib/learning/search-cards";
import checks from "../content/completion/search-practice-answers.json";

// Independent reference using array slices and zero-based offsets.
function probes(xs: number[], goal: number, start = 0): number[] {
  if (!xs.length) return [];
  const mid = Math.ceil(xs.length / 2) - 1;
  const pos = start + mid + 1;
  if (xs[mid] === goal) return [pos];
  return [pos, ...(goal < xs[mid] ? probes(xs.slice(0, mid), goal, start)
    : probes(xs.slice(mid + 1), goal, pos))];
}
const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

function play(mode: SearchMode, cards: readonly number[], target: number) {
  const path: number[] = [];
  let lo = 1, hi = cards.length;
  for (;;) {
    const p = nextCard(mode, lo, hi);
    if (p === null) return { path, found: false };
    if (p < lo || p > hi || path.includes(p)) throw Error("Search failed to advance");
    path.push(p);
    if (cards[p - 1] === target) return { path, found: true };
    ({ lo, hi } = narrow(mode, lo, hi, cards[p - 1], target));
  }
}
it("shrinks inclusive ranges and distinguishes a missing value from a last-card match", () => {
  for (let n = 0; n <= 64; n++) {
    const xs = seq(n).map(k => k * 2);
    for (let goal = 1; goal <= 2 * n + 1; goal++) {
      expect(play("binary", xs, goal)).toEqual({path: probes(xs, goal), found: xs.includes(goal)});
    }
  }
  for (const mode of ["linear", "binary"] as const) {
    const runs = searchDecks[mode].map(({cards, target}) => play(mode, cards, target));
    expect(runs.map(r => r.path.length)).toEqual(mode === "linear" ? [4,3,8,8] : [3,3,4,1]);
    expect(runs.map(r => r.found)).toEqual(mode === "linear" ? [true,true,false,true] : [true,false,true,true]);
  }
});

it("checks all worked answers and strips solutions from the public practice list", () => {
  const length = (xs: number[], x: number) => xs.includes(x) ? xs.indexOf(x) + 1 : xs.length;
  const odds = [4,9,12,16,20,8];
  const linear = [
    length([42,8,15,3,27],15), length([6,14,6,22,9],6), length([2,17,4,31,8,12],5),
    7-length([18,9,4,25,10,1,7],10), [35,28,21,14,7].indexOf(7),
    length([11,5,16,2,8,13],2)*3+" שניות", length(odds,20)-length([...odds].reverse(),20),
    7-1, [4,7,7,2,7,3].indexOf(7,2)+1, [3,14,3,8,3,11,9].length,
    length(seq(9),10), length([],1), 15-6, 18-2*6,
    [8,4].reduce((sum,x)=>sum+length([4,12,8,17,2],x),0), 2*7+2,
    (2+5+8)/3, 4*6-(3+8+6), seq(5).reduce((sum,i)=>sum+i,0),
    4+3, 9-2, 12-(4+2), 5+3-1, 6-2,
  ];
  const middle = (a:number,b:number)=>seq(b-a+1).map(i=>a+i-1)[Math.ceil((b-a+1)/2)-1];
  const binary = [
    middle(1,9), middle(1,12), middle(8,15), middle(3,13)+1, middle(5,17)-1,
    16-middle(1,16), middle(1,16)-1, probes([2,6,11,15,19,24,30],24).length,
    [1,4,7,10,14,20,28][probes([1,4,7,10,14,20,28],7)[1]-1],
    probes([3,5,8,12,16,19,22],13).length, probes(seq(8).map(i=>i*4),40).length,
    [6,9,11,15,17,22,25,31][probes([6,9,11,15,17,22,25,31],1).at(-1)!-1],
    12+1, probes([1,3,5,5,5,7,9],5)[0], [3,20,8,12,15].indexOf(20)+1,
    14-probes(seq(15),14).length, probes(seq(15),1).length-1,
    seq(31).filter(i=>i>16&&i<24).length,
    Math.max(...seq(33).map(k=>probes(seq(31),k-1).length)),
    seq(8).filter(n=>probes(seq(n),n).length<=3).at(-1),
    Math.ceil((6+11)/2), probes(seq(63),40).length, probes(seq(10),10)[2], 2-(2-1+1),
  ];
  const prompts = new Set<string>();
  for (const [slug, expected] of [["linear-search-worst-case",linear],["binary-search-interval",binary]] as const) {
    const tasks = measurementPractice(slug);
    expect(tasks.map(t=>t.answer)).toEqual(expected.map(String));
    expect(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)}))).toEqual(checks[slug]);
    expect(practicePrompts(slug)).toEqual(tasks.map(t=>({prompt:t.prompt,hint:"hint" in t ? t.hint : ""})));
    for (const t of tasks) prompts.add(t.prompt);
  }
  expect(prompts.size).toBe(48);
});
