import { it, expect } from "vitest";
import primary from "../src/lib/learning/primary-practice.json";
import lessons from "../src/lib/learning/additional-lessons.json";
import { measurementPractice, practiceHeadings } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import reviews from "../content/completion/primary-practice-answers.json";

const checks = {
  "three-digit-place-value-zero": ["א׳–ג׳", [400+7,560-506,800-8,600+12*10,300+8,900+20,684+4*10,Math.floor(935/10),500+30+2*3,500-401,275-205,600+(17-6-2)*10+2]],
  "column-addition-carry-ten": ["א׳–ג׳", [28+17,146+238,270+160,386+257,154+38,85-47,125+67+48,399+206,219+86,352+189-500,670-285,500-468]],
  "subtraction-borrow-across-zero": ["א׳–ג׳", [302-7,405-28,600-146,508-203,704-90,503-26,800-549,901-898,604-217-(604-237),700-85-15,369+38,4*100+10*10+10]],
  "half-quarter-equal-pieces": ["א׳–ב׳", [6/2,4*2/4,4*2,12-12/4,8/2-2,4/2,4-3,(6-4)/2,4*3,2**2-1,8/2-8/4,[2,3,3,4].filter(n=>n===12/4).length]],
  "unit-fractions-bigger-denominator": ["א׳–ג׳", [Math.max(6/2,6/3),Math.min(8/4,8/8),12/3-12/4,6/3,8/4,10/2-10/5,12/6+1,16/4-16/8,9/(9/9),12/3,20/4-20/5,2*10/5]],
  "fair-share": ["א׳–ג׳", [8/4,10%3,Math.floor(9/2),5*3+2,4-13%4,16%3,20/4-20/5,Math.floor(5/3),(18-2)/4,3-7%3,19%5,4*5+4-1]],
  "equal-groups-times-story": ["ב׳–ג׳", [4+4+4,6*2,5+5,4*4,3*5-1,2*3+5,4*3,6*(1+2),(5-2)*5,3*4-4*3,5*(10-1),3*3+2*2]],
  "division-question-units": ["ג׳–ד׳", [18/3,18/3,20/5,20/5,24/4,24/4,27/3*2,32/8,32/8,(40-4)/6,48/8-2,30/5-5]],
  "change-from-twenty-shekels": ["ב׳–ג׳", [20-8,20-5-3,20-5-2,20-17-2,20-(15-4),(20-2*6)/2,25-9,(20-11)-(20-18),(20-5)/3,2,20-20,20-10+4]],
  "change-from-fifty-count-up": ["ב׳–ג׳", [50-27,50-18-24,5000-3950-1000,5000-4780,50-3*5-2,(5000-2*1250)/100,53-43,17-(50-38),(50-4*9)/2,48-35,50-3*600/100,5]],
  "elapsed-minutes-within-hour": ["ב׳–ג׳", [20-5,35-0,(9-4)*5,(40-10)/5,25+20,50-15,20-12,(55-15)-(35-5),25-10+40-30,(45-30)/5,43-18-20,(39-15)/2]],
  "minutes-to-next-hour": ["ב׳–ג׳", [60-50,(12-7)*5,60*3/4,60-55,(60-20)/5,60-48,60-38-10,(60-42)-(60-54),(60-35)/5,60-43-7,60-4-30,(60-40-4)/2]],
  "even-odd-pairs": ["א׳–ב׳", [8/2,7%2,5*2,(11-1)/2,[13,14,15].find(n=>n%2===0),(9+1)%2,6*2+1,(15-3)/2,8+2,9*2-17,[3,6,10,13,18].filter(n=>n%2===0).length,(4-1)*2]],
  "odd-plus-odd-makes-even": ["ב׳–ג׳", [(5+7)/2,Math.floor((9%2+3%2)/2),(8+5)%2,(11+7)%2,(13+3-2)/2,7%2+9%2,14-5,[2,5,7,8].filter(n=>(n+3)%2===0).length,(3+5+7)%2,(9*2)/2,(5+1)/2,(9+11-2*2)/2]],
  "near-doubles-add-one": ["א׳–ב׳", [3+4,6+5,7+8,8+7+1,9+8,2*Math.min(4,5),2+3+1,10+9,(13-1)/2,8+9-1,12-5-4,(15+1)/2]],
  "equals-sign-both-sides": ["א׳–ב׳", [2+4,8-3,5+4-6,10-3,6+6-5,4+5-9,12-(5+4),8+5-2,3+6+4,12-(15-6),14/2,20-(8+9)]],
  "number-line-hops-to-twenty": ["א׳–ב׳", [6+4,12+1,13-8,16-3,9+0,7-5,11+5-2,20-17,12+7-4,(14+16)/2,(8-2)-(14-10),12/2]],
  "skip-count-by-fives-ones-digit": ["א׳–ב׳", [4*5,15+5,(20+30)/2,Math.ceil(31/5)*5,30/5,45-2*5,(7*5)%10,3*5+2,3+2*5,(35-20)/5,25-4*5,28%5]],
  "make-ten-bridge-addition": ["א׳–ב׳", [Math.min(10-7,5),8+6,9+4-10,6+7,15-8,4+3+6,9-(10-7),8+4,5+8-10,9+8,6-(10-6),18-(7+8)]],
  "subtract-down-through-ten": ["א׳–ב׳", [13-5,16-10,8-(15-10),12-6,11-4-2,17-9,14-9,12-5,18-9+2,13-7,(15-7)/2,11-8]],
  "count-on-from-bigger-addend": ["א׳", [3+8, 2+13, 9+4, Math.max(5,7), 16-12, 14+5, 6+6, 0+17, 11+3+1, 5-(10-8), 16+2+2, 12-4]],
  "greater-less-signs-crocodile": ["א׳", [Math.max(9,6), Math.min(12,17), 8-5, (10+12)/2, Math.max(7+2,10), Math.min(14,4,18), Math.min(0,1), 15+1, (13+11)/2, [20,9,16].sort((x,y)=>x-y)[1], 6+6, [5,8,11,14].filter(n=>n>5&&n<14).length]],
  "take-away-subtraction-story": ["א׳", [9-3, 12-2, 15-7, 11-6, 9+4, 8-8, 14-2, 18-5-3, 10-4+1, 16-9, 13-8, 20-9]],
  "israeli-coins-make-amount": ["ב׳", [5+2*2+1, 8-5-2, 14/2, (10-6)/2, 3*5-(10+2*2), 1+(10-5), 4/2, 12-10, (11-5)/2, 15-(2*4+3), 3, 8-5]],
  "halve-tens-and-ones-separately": ["ג׳", [48/2, 36/2, 74/2, 62/2, 90/2, (50-2)/2, 68/2+3, 82/2-6, 27*2/2, (80-2)/2, (64+28)/2, 96/4]],
  "hundreds-regroup-as-tens": ["ג׳", [230/10, 47*10, Math.floor(506/10), (360-200)/10, Math.floor(782/10), 4*100+3*10-80, 30*10-295, 600/10-54, 398+10, 65*10+4, 2*10-7, 840/10-8*10]],
  "double-one-halve-other": ["ד׳", [5*18, 12*15, 25*2*2, 14*9/7, 6*35, 8*15-4*15, 16*5/20, 24*7/14, 13*6, 18*12+9*24, 32/4, 28*5]],
  "same-numerator-compare": ["ד׳", [24*3/4-24*3/8, Math.max(12*2/3,12*2/6), 20/2-20/4, 30*3/5+30*3/10, 24*2/4-48*2/8, 36*3/4-36*3/6, [5,10,3].sort((x,y)=>2/x-2/y)[1], 40*3/5-40*3/8, 24-24*5/6, 100/4-60/3, 24/2-24*3/8, 36*2/3-36*4/9]],
  "grade-one-shapes-on-the-paper-table": ["א", [3, 4, 0+1, 1, 3*2, 1+0, 2, 4-1, 2+1, 2, 2*4, 3+1]],
  "grade-two-rectangle-rows-and-shares": ["ב", [3*5, 16/4, 2*6-9, 12/3, 2*8/2, 18/3, 4*5*3/4, 2*7-3*4, 4*4-4, 2*(5+1), 18/2-18/3, 4*(4-1)]],
  "ratio-and-reference-whole": ["ו", [1200/(12+8), (12-8)*100/8, 6/2*5, 32*3/(3+5), 9*3, 1400/20-1800/30, (50-40)*100/50, 12*7/3, 10-5, 24/3, Math.floor(Math.min(22/4,18/3)), 80*3/4/2]],
  "first-number-notebook": ["א", [4+3, 9-2, 10-6, 2*5, 8-5, 7+4, 13-10, 12-2, 14+0, 9+6, 16-7, 8+5-3]],
  "two-digit-strategies": ["ב", [32+24, 47+8, 60-17, 61-38, 41-16, 28+29, 100-64, 72-26, 18+27-9, 80-53, 36-(84-74), 52-90/2]],
  "groups-and-products": ["ג", [6*4, 32/8, 27/3, 8*5, 7*3-2, 4*8/4, (8-5)*3, 35%4, Math.ceil(34/8), 6*4/3, 3*4*2, (40-4*8)/4]],
  "fraction-units-and-wholes": ["ד", [20/4, 6*3, 8-3, 24*3/4, 10/2, 7-4, 16*(3/4-1/2), 4*5-2*8, 12/2*5, 2/3*6, 40*(1-3/8-2/8), 24*(1-1/4)/2]],
} as const;

for (const slug of Object.keys(checks) as (keyof typeof checks)[]) {
  it("checks grade, independently calculated quantities and full solution receipts for " + slug, () => {
    const [band, results] = checks[slug];
    expect(lessons.filter(l => l.slug === slug).map(l => l.band)).toEqual([band]);
    const published = ["three-digit-place-value-zero", "column-addition-carry-ten", "subtraction-borrow-across-zero", "half-quarter-equal-pieces", "unit-fractions-bigger-denominator", "fair-share"].includes(slug) ? "2026-12-15" : ["equal-groups-times-story", "division-question-units", "change-from-twenty-shekels", "change-from-fifty-count-up", "elapsed-minutes-within-hour", "minutes-to-next-hour", "even-odd-pairs", "odd-plus-odd-makes-even", "near-doubles-add-one", "equals-sign-both-sides", "number-line-hops-to-twenty", "skip-count-by-fives-ones-digit", "make-ten-bridge-addition", "subtract-down-through-ten", "count-on-from-bigger-addend", "greater-less-signs-crocodile", "take-away-subtraction-story", "israeli-coins-make-amount"].includes(slug) ? "2026-12-14" : "2026-12-13";
    const revised = measurementRevisions["/learn/"+slug];
    expect(revised && revised >= published, slug).toBe(true);
    expect(practiceHeadings(slug, false).questions).not.toContain("במדידה");
    const tasks = measurementPractice(slug);
    expect(tasks).toEqual(primary[slug]);
    expect(tasks.map(t => Number(t.answer.split(" ")[0]))).toEqual(results);
    expect(tasks.map(task => ({sha256: workedTaskDigest(task), answer: task.answer}))).toEqual(reviews[slug]);
  });
}

it("keeps all 420 primary prompts, hints and solution explanations distinct", () => {
  const tasks = Object.values(primary).flat();
  for (const key of ["prompt", "hint", "why"] as const) {
    expect(new Set(tasks.map(t => t[key].normalize("NFC"))).size).toBe(420);
    expect(tasks.every(t => t[key].length >= 20)).toBe(true);
  }
});

it("checks exact coin choices against every possible purse for the constrained tasks", () => {
  function purses(amount: number, coins: number[]): number[][] {
    if (amount === 0) return [[]];
    return coins.flatMap((coin, i) => coin > amount ? [] :
      purses(amount - coin, coins.slice(i)).map(rest => [coin, ...rest]));
  }
  const whole = [1, 2, 5, 10];
  expect(Math.min(...purses(20-14, [5,2,1]).map(p => p.length))).toBe(2);
  expect(Math.min(...purses(19, [5,2]).map(p => p.length))).toBe(5);
  expect(purses(12, whole).filter(p => p.length === 2)).toEqual([[2, 10]]);
  expect(purses(11, [2, 5])).toEqual([[2, 2, 2, 5]]);
  expect(Math.min(...purses(17, whole).map(p => p.length))).toBe(3);
  expect(purses(8, [1, 2]).filter(p => p.length === 5)).toEqual([[1, 1, 2, 2, 2]]);
});
