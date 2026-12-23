import { it, expect } from "vitest";
import middle from "../src/lib/learning/middle-practice.json";
import lessons from "../src/lib/learning/additional-lessons.json";
import { practiceCounts, measurementPractice, practicePrompts, practiceHeadings, isMiddlePractice } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import reviews from "../content/completion/middle-practice-answers.json";

import { isolateMath } from "../src/lib/learning/math-direction";

// Enumerate actual beats and ordered sequences independently of the solution text.
const beats = Array.from({length: 101}, (_, i) => i);
const nextBeat = (...intervals: number[]) => beats.find(b => b > 0 && intervals.every(i => b % i === 0))!;
const tosses = (n: number) => Array.from({length: 2**n}, (_, i) => i.toString(2).padStart(n, "0"));
// Start at the check digit and work right to left, independently of the classroom method.
function weighted(code: string) {
  return [...code].reverse().reduce((n, digit, i) => n + Number(digit) * (i % 2 ? 3 : 1), 0);
}
const digits = Array.from({length: 10}, (_, i) => i);
const checkDigit = (prefix: string) => digits.find(d => weighted(prefix + d) % 10 === 0);
const exponent = (n: number) => Number(n.toExponential().split("e")[1]);
const coefficient = (n: number) => Number(n.toExponential().split("e")[0]);
const faces = [1,2,3,4,5,6];
const dice = faces.flatMap(a => faces.map(b => ({a, b, sum:a+b, gap:Math.abs(a-b)})));
const coins = tosses(2);
const mixed = (s: string) => s[0] !== s[1];
const isRight = ([a,b,c]: number[]) => a*a+b*b === c*c;
const checks = {
  "pythagorean-converse-right-angle": ["ז׳–ט׳", [
    8**2+6**2, 12**2-7**2-9**2, Math.hypot(5,12), 30-5-13, 225-81,
    [[3,4,5],[6,7,8],[8,15,17]].filter(isRight).length, 16-Math.hypot(9,12), (5*4)**2,
    Math.hypot(20,21), 2*6**2, Math.sqrt(25**2-7**2), [25,26,27].filter(c=>isRight([10,24,c])).length,
  ]],
  "pythagoras-diagonal-shortcut": ["ז׳–ט׳", [
    Math.hypot(12,9), 8+15-Math.hypot(8,15), Math.sqrt(41**2-40**2), 18+24+Math.hypot(18,24),
    Math.hypot(3*50,4*50), (70-Math.hypot(30,40))/2, Math.hypot(60/5,5), Math.hypot(16,30)/2,
    2*Math.hypot(20,21), Math.hypot(46/2-8,8), Math.hypot(12,16)-Math.hypot(12,5), (6+8-Math.hypot(6,8))*15,
  ]],
  "parallel-line-similar-triangles": ["ח׳–ט׳", [
    18/2, 25*6/15, 12*14/8, 30*4/(4+6), 27*2/3, 20*(25-10)/25, 66*16/24,
    96/2**2, 100*(5**2-3**2)/5**2, 5*6/3, 6*10/4, 15*(12-9)/9,
  ]],
  "degrees-minutes-seconds-map": ["ז׳–ט׳", [
    3*60+20, 155%60, (8.75-8)*60, 100*18/60, 4*60+15, 60**2/2, (7.125*3600)%60,
    10*60+5-(9*60+50), ((38+21)*60+45+30)%60, 35-(-20), 30-30*60/100, (60+12)/6,
  ]],
  "two-coins-sample-space": ["ז׳–ט׳", [
    coins.length, coins.filter(mixed).length*100/4, coins.filter(s=>s.includes("0")).length*100/4,
    coins.filter(s=>s==="11").length*100/4, 100/coins.filter(s=>s.startsWith("1")).length,
    coins.filter(s=>s.includes("1")).length, new Set(coins.map(s=>s.split("1").length)).size,
    80/coins.length, 60-17-11, 100/tosses(1).length, tosses(4).length,
    tosses(4).filter(s=>mixed(s)&&mixed(s.slice(2))).length*100/16,
  ]],
  "two-dice-sum-table": ["ז׳–ט׳", [
    dice.length, dice.filter(r=>r.sum===7).length, dice.filter(r=>r.sum===10).length,
    dice.filter(r=>r.sum<5).length, dice.filter(r=>r.sum%2===1).length*100/36,
    dice.filter(r=>r.sum%5===0).length, dice.filter(r=>r.a===4&&r.sum>7).length,
    new Set(dice.map(r=>r.sum)).size, dice.filter(r=>r.sum===8&&r.a!==r.b).length,
    dice.filter(r=>r.sum===11).length*72/36, Math.min(...dice.filter(r=>r.sum===9).map(r=>r.a)),
    dice.filter(r=>r.a===2).reduce((v,r)=>v+r.sum,0),
  ]],
  "two-dice-difference-table": ["ז׳–ט׳", [
    Math.max(...dice.map(r=>r.gap)), ...[0,1].map(n=>dice.filter(r=>r.gap===n).length),
    dice.filter(r=>r.gap>=4).length, dice.filter(r=>r.a===3&&r.gap===2).length,
    dice.filter(r=>r.gap===3&&r.sum===7).length, dice.filter(r=>r.gap%2===0).length*100/36,
    dice.filter(r=>r.gap===2).length*90/36, new Set(dice.filter(r=>r.gap===4).map(r=>r.a)).size,
    dice.filter(r=>r.a===6).reduce((v,r)=>v+r.gap,0),
    dice.filter(r=>r.gap===1).length/dice.filter(r=>r.gap===5).length,
    dice.filter(r=>r.gap<2&&(r.a===r.b||r.a===6||r.b===6)).length,
  ]],
  "rel-freq-estimate": ["ז׳–ט׳", [
    100*14/40, 80*30/100, 18*100/15, 100*(6+14)/(10+40), 54-100/2,
    Math.round(100*(5+1)/(25+1)), 200*12/50, 100*(50-18-12)/50,
    beats.find(n=>(4+n)/(16+n)===.5), (30+30)*15/100-3, 100*9/20-44, faces.filter(f=>f===6).length,
  ]],
  "cube-edge-doubling": ["ז׳–ט׳", [
    3**3, 6**3/2**3, 6*5**2, Math.cbrt(64), 5**3-4**3, Math.sqrt(216/6)**3,
    12**3/3**3, Math.cbrt(8)**2, (4-2)**3, 2*(6*3+6*3+3*3), (96/12)**2, Math.round(100*(1-.5**3)),
  ]],
  "cylinder-label-lateral-area": ["ז׳–ט׳", [
    18*7, 2*4*9, 25*6+2*6, 240/10, 21*15-21*5, 14*22/7*5,
    2*3, 19*11-19*8, Math.floor(200/24), 32*5*3/4, 2*3**2, 30*8/20,
  ]],
  "ring-area-annulus": ["ז׳–ט׳", [
    (5+2)**2-5**2, (20**2-12**2)/4, Math.sqrt(45+2**2), 13-Math.sqrt(13**2-144),
    (14-7)*(14+7)*22/7, (6**2-5**2)-(3**2-2**2), 100*(1-.5**2), (10**2-6**2)/4,
    (9**2-3**2)/(3**2-1), 2*8+2*3, (6-5)*(6+5)*4, (9**2-4**2)-(9**2-6**2),
  ]],
  "distance-two-points-pythagoras": ["ח׳–ט׳", [
    Math.hypot(6,8), Math.hypot(5-(-7),0), Math.hypot(0,-11-(-2)), Math.hypot(10-(-2),-2-3),
    Math.sqrt(17**2-15**2), 9+12-Math.hypot(9,12), Math.hypot(3*20,4*20), 5**2+5**2,
    Math.hypot(15+7-7,20-4+4), Math.hypot(16/2,12/2), Math.hypot(7,24)-24, 2*Math.sqrt(10**2-6**2),
  ]],
  "negative-base-square-order": ["ז׳–ט׳", [
    (-6)**2, -(5**2), (-4)**2 - (-(4**2)), (-2)**5, (-3)**2+(-3)**3,
    -Math.sqrt(Math.sqrt(81)), -((-7)**2), digits.filter(i => (-4)**i < 0).length,
    (-1)**36 - (-1)**35, (-3-2)**2, (-2)**4/(-2)**3,
    digits.slice(1,7).filter(i => (-3)**i === -(3**i)).length,
  ]],
  "scientific-notation-powers-ten": ["ז׳–ט׳", [
    exponent(48000), exponent(0.00072), 3.06e5, exponent(62e3), String(9e-6).split(".")[1].indexOf("9"),
    8e7/8e4, digits.find(i => 5.1*10**i > 100 && 5.1*10**i < 1000), exponent((9+1)/100),
    Number(coefficient(7020000).toFixed(2).at(-1)), exponent(4.5e6/1000), String(3e8).length, .004/.0004,
  ]],
  "scientific-notation-multiply": ["ח׳–ט׳", [
    coefficient(300*2000), exponent(400*5000), 8000*.003, exponent(.02*.003), .0004*25000, 1.2e3*5e2/1000,
    String(7*8/10).replace(".", "").split("").reduce((a,b)=>a+Number(b),0),
    Math.round(.1**2/.01**2), exponent(1.2e6/3e2/4), exponent(.00008*600), 1e4*1e-2, Math.round(coefficient(.02**3)),
  ]],
  "ean-thirteen-check-digit": ["ז׳–ט׳", [
    weighted("1234567890120"), checkDigit("724150830612"), checkDigit("555555555555"),
    weighted("4001002400140")-weighted("4001002400100"), checkDigit("001234001234"),
    (60-weighted("20")+weighted("50"))%10, digits.find(d => (51+weighted(d+"0"))%10===0),
    checkDigit("317200060412"), weighted("270")-weighted("720"), weighted("2064000001979")%10,
    digits.find(d => (82+weighted(String(d)))%10===0), checkDigit("761200060412"),
  ]],
  "order-of-discounts": ["ז׳–ט׳", [200*3/4*9/10, 300-300*81/100, 100-80*3/4, (80-12)/2-(80/2-12), 90*4/3*5/4, 250*4/5-174, 100*(120-96)/120, 480/2*3/4-480*3/4/2, 2*25*4/5-5, 100*120*2/3*3/4/120, 360-Math.min(360/5,50), 240*7/10-240*3/4*9/10]],
  "rhythm-phase": ["ז׳–ט׳", [nextBeat(4,6), 5+nextBeat(3,8), beats.filter(b=>b<=54 && !(b%6 || b%9)).length, beats.find(b=>b%4===2 && b%6===0), beats.filter(b=>b%4===0 && b%6===1).length, nextBeat(4,6,10), nextBeat(8,12)*60/120, beats.filter(b=>b>0 && b<nextBeat(5,8) && b%5===0).length, [7,8,9,10].find(n=>nextBeat(6,n)===24), nextBeat(6,16)/4, beats.find(b=>b%5===1 && b%7===3), beats.filter(b=>b>=20 && b<=70 && b%15===4).length]],
  "circle-area-radius": ["ז׳–ט׳", [5**2, (14/2)**2*22/7, 2*Math.sqrt(81), 6**2/2**2, 10**2-6**2, (16/2)**2/2, 4*3*3**2/4, 10**2-3*(10/2)**2, 6**2/(2*3**2), 100-100*8**2/10**2, 100/2**2, 3*4**2/8]],
  "gamblers-fallacy-coin-streak": ["ז׳–ט׳", [100/2, 100/tosses(2).length, tosses(3).length, 100*tosses(2).filter(s=>s.includes("0")).length/4, tosses(4).filter(s=>s.replaceAll("0","").length===1).length, 100*18/30, 100*(8+12)/(10+40), 80/2, 30/2-(20-14), tosses(3).filter(s=>s[0]!==s[2]).length, 100*tosses(2).filter(s=>s[0]!==s[1]).length/4, 100*(1/16-1/16)]],
  "cooling-intervals": ["ז׳–ט׳", [(71-53)/(8-2), (84-68)/4-(68-56)/6, (48-32)*3/(60-48), (90-70)/10, 5-(-7), (47-32)/(60-52+7), 46-(9-4)*3, 56-3*(56-40)/8, 7-4, 3+(58-34)/4, 15/5-18/9, 55-(82-8*(82-70)/3)]],
  "polygon-interior-angle-sum": ["ז׳–ט׳", [5-2, 7*180-360, (1440+360)/180, 540-90-115-120-105, 180-360/8, 360/(180-156), 540-360, (720-4*110)/2, 6*180-720, 180*(2*3+1), 360-2*120-90, 12-3]],
  "linear-equation-with-brackets": ["ז׳–ט׳", [27/3-2, 28/4+3, (17-10)/(2-1), (30-10)/2-4, 2*4/(3-2), (3+10-3)/(5-3), (42/2-5)/2, (36-1)/(3+2), 6-(24/3-4), 11*2-6, 45/(2*3-1), (4*3+2)/(4-3)]],
  "inverse-proportion-pumps-hours": ["ז׳–ט׳", [2*6/3, 5*8/4, 36/4-36/6, 45*4/3, 12*10/15, 18*4/12, Math.ceil(3*10/7), (6*8-2*6)/4, 50-12*50/15, 8*9/6-9, 4*45*2/6, 3*2.5*60/5]],
  "coordinate-reflection": ["ז׳–ט׳", [4*2, Math.abs(2*3-7), 0, (14+2)/2, [5,9].reverse()[0], 2*10-3, 2*9-(2*6-4), 2*(1+3+5), 2*(3+7), 12/2/2, 5*2+2, 2*8-3-11]],
  "percent-up-then-down": ["ז׳–ט׳", [100*120/100*80/100, 80*3/4*5/4, 500-500*9/10*9/10, 100*(200-160)/160, 75*4/5, 100*(3/2*2/3-1), 120*8*9-120*70, 40*3/4, 300*11/10-30, 200*12/10*8/10, 18*4, 100*(400-440*9/10)/400]],
  "pythagoras-ladder-wall": ["ח׳–ט׳", [Math.sqrt(5**2-3**2), Math.hypot(12,9), Math.sqrt(13**2-5**2)-5, Math.hypot(8,15)-15, Math.hypot(7,24)*2, Math.sqrt(30**2-24**2), Math.sqrt(10**2-(16/2)**2), 16-Math.hypot(9,12), Math.hypot(8-2,11-3), 2*7**2, Math.hypot(80,150), 20+21-Math.hypot(20,21)]],
  "similar-triangles-shadow-height": ["ח׳–ט׳", [2*12/3, 6*15/9, 6*10/4, 28*3, 32*5/20, 3*35/5, 150*6/100, 7*18/6, 3*20/4, 14*12/8-12, 6*2*4*2/2, 2*(5+10)/5]],
} as const;

for (const slug of Object.keys(checks) as (keyof typeof checks)[]) {
  it("checks grade, independently calculated quantities and full solution receipts for " + slug, () => {
    const [band, results] = checks[slug];
    expect(lessons.filter(l => l.slug === slug).map(l => l.band)).toEqual([band]);
    const published = "2026-12-14";
    const revised = measurementRevisions["/learn/"+slug];
    expect(revised && revised >= published, slug).toBe(true);
    expect(practiceHeadings(slug, false).questions).not.toContain("במדידה");
    const tasks = measurementPractice(slug);
    expect(tasks).toEqual(middle[slug]);
    expect(isMiddlePractice(slug)).toBe(true);
    expect(practicePrompts(slug)).toEqual(middle[slug].map(({prompt,hint}) => ({prompt,hint})));
    expect(tasks.map(t => Number(t.answer.split(" ")[0]))).toEqual(results);
    expect(tasks.map(task => ({sha256: workedTaskDigest(task), answer: task.answer}))).toEqual(reviews[slug]);
  });
}

it("keeps all 336 middle prompts, hints and solution explanations distinct", () => {
  const tasks = Object.values(middle).flat();
  for (const key of ["prompt", "hint", "why"] as const) {
    expect(new Set(tasks.map(t => t[key].normalize("NFC"))).size).toBe(336);
    expect(tasks.every(t => t[key].length >= 20)).toBe(true);
  }
});

it("keeps solutions private for practice without hints and ignores unknown slugs", () => {
  const slug = "rectangle-fixed-perimeter";
  expect(practicePrompts(slug)).toStrictEqual(measurementPractice(slug).map(({prompt}) => ({prompt})));
  expect(practicePrompts("unknown")).toEqual([]);
});

it("isolates entire bracket equations in the shared RTL print and web formatter", () => {
  const examples = [
    "4(x − 3) = 28", "2(x + 5) = x + 17", "30 − 2(x + 4) = 10", "5(x − 2) + 3 = 3(x + 1)",
    "3(12 − x) = 2x + 1", "3(x + 4) = 24", "2(3x + 1) − (x + 2) = 45",
  ];
  const prompts = middle["linear-equation-with-brackets"].filter(t => t.prompt.includes("="));
  expect(prompts).toHaveLength(examples.length);
  prompts.forEach(({prompt}, i) => {
    const equation = examples[i];
    expect(isolateMath(prompt).replace(/\u00a0/g, " ")).toContain("\u2066" + equation + "\u2069");
  });
});

it("exposes only measured question and hint counts to the library", () => {
  expect(practiceCounts("ean-thirteen-check-digit")).toStrictEqual({practiceCount: 12, hintCount: 12});
  const slug = "rectangle-fixed-perimeter";
  expect(practiceCounts(slug)).toStrictEqual({practiceCount: practicePrompts(slug).length, hintCount: 0});
  expect(practiceCounts("constructor")).toStrictEqual({practiceCount: 0, hintCount: 0});
});
