import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { explanations } from "../src/lib/learning/explanations";
import examples from "../src/lib/learning/applied-computing.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedExamples } from "../src/lib/growth/worked-examples";
import { coverageGroups, matchingGaps } from "../src/lib/growth/gap-search";

const keys = Object.keys(examples) as (keyof typeof examples)[];
it("binds each original solution to its published Hebrew upper-grade lesson", () => {
  expect(keys).toHaveLength(39);
  const texts = new Set<string>();
  for (const slug of keys) {
    const lesson = resources.find(r => r.slug === slug)!;
    expect(lesson).toMatchObject({ subject: "חשיבה חישובית", band: "ט׳–י״ב" });
    expect(lesson.lang ?? "he").toBe("he");
    const e = examples[slug];
    expect(explanations[slug]).toEqual(e);
    expect(measurementRevisions["/learn/" + slug]).toBeTruthy();
    expect(e.steps).toHaveLength(3);
    for (const part of [e.title, e.problem, ...e.steps, e.check]) {
      expect(part).toMatch(/[א-ת]/);
      expect(texts.has(part)).toBe(false);
      texts.add(part);
    }
  }
});

it("checks numerical answers, ties, interval edges, calendar and text semantics", () => {
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const digits = ["42", "٤٢", "²"];
  const inputs = ["ΟΣ", " ος ", "ο ς"];
  const encoded = (173 & ~7) | 2;
  const side = range(11).filter(x => x && !(84 % x) && !(60 % x)).pop()!;
  const dice = range(6).flatMap(i => range(6).map(j => [i + 1, j + 1]));
  const differences = dice.filter(([a,b]) => Math.abs(a-b) === 4).length;
  expect(dice.filter(([a,b]) => a+b === 9)).toHaveLength(differences);
  const pairs = range(5).flatMap(i => range(i).map(j => [i,j]));
  const bins = [0, 9, 10, 10, 19, 20, 30, 31].filter(t => t <= 30).map(t => Math.min(2, Math.floor(t/10)));
  const rank = (a: number[]) => a.sort((x,y) => x-y)[Math.ceil(a.length * .8)-1];
  const times = [14,3,7,5,9,7,20];
  const route = (x: number,y: number) => Math.abs(x-2)+Math.abs(y-3)+Math.abs(9-x)+Math.abs(8-y);
  const width = range(120).filter(x => x >= 97 && x < 137).length;
  const height = range(80).filter(y => y >= 65 && y < 85).length;
  const stride = Math.ceil(7*3/4)*4;
  const pixels = range(100).find(p => p+16*3 < 3*p)!;
  const frames = range(100).filter(i => i/25 >= 2 && i/25 < 2.4);
  const errors = [1,3,6,7].map(x => Math.min(...[0,4,8].map(v => Math.abs(v-x))));
  const sum = errors.reduce((a,b) => a+b);
  const end = new Date(Date.UTC(2024, 1, 28+9));
  expect(end.getUTCDay()).toBe(5);
  expect(examples["calendar-weekday"].steps[2]).toContain("במרץ, יום שישי");
  const charge = (t: number) => Math.min(25, Math.ceil((t-10)/15)*7);
  const duration = (n: number) => 5*Math.ceil(n/8)+2*n;
  const postage = (kg: number) => kg <= 2 ? 9 : 24;
  const answers: Record<keyof typeof examples, number[]> = {
    "alignment-fill": [72,12034].map(n => String(n).padStart(4,"0").length+1),
    "unicode-scope": [digits.filter(s => /^\p{Nd}+$/u.test(s)).length,
      digits.filter(s => /^[\p{Nd}²]+$/u.test(s)).length],
    "case-fold": [new Set(inputs.map(s => s.trim().toLowerCase().replace(/ς/g,"σ"))).size],
    "bit-fields": [encoded, encoded >> 3, encoded & 7],
    "reduced-ratio": [22*35/14-50],
    "tiling-divisors": [84/side, 84*60/side**2],
    "cycle-orders": [range(19).find(i => i>0 && (2+i*12)%18 === 2)!],
    "integer-roots": [Math.ceil(Math.sqrt(230))**2-230],
    "weighted-centre": [((3+2)*8-3*2)/2],
    "parallel-resistance": [1/(1.5/9-1/9)],
    "divider-voltage": [10*3/5,10*2/5,10*(3-2)/5],
    "meter-energy": [((24*60-40)*6-40*180)/60],
    "work-projection": [5*8+0*6-2*3],
    "wave-fronts": [62-(8-5)*(62-14)/(8-2)],
    "period-frequency": [Math.floor(10*(13-1)/9)],
    "round-trip-speed": [12/(24/12-12/8)],
    "tank-blending": [600-600*20/30],
    "yield-loss": [Math.ceil(10*5*4/(3*3))],
    "population-merge": [(20*17-8*20)/(20-8)],
    "dice-events": [differences, dice.length],
    "sample-orders": [range(6).flatMap(i => range(i).flatMap(j => range(j))).length],
    "multiset-arrange": [pairs.filter(p => p.includes(0) === p.includes(4)).length],
    "pigeonhole-guarantee": [7*(4-1)+1],
    "cumulative-bands": [(53-18)/5,53-4*(53-18)/5],
    "hist-bin-edges": range(3).map(i => bins.filter(b => b === i).length),
    "normalise-score": [(35-5)*15/(50-5),15,(44-20)*15/(60-20)],
    "percentile-nearest": [rank([...times,4]),rank([...times,4])-rank(times)],
    "manhattan-geometry": [route(6,4),route(1,7),route(1,7)-route(6,4)],
    "chebyshev-walk": [Math.max(8-2,7-3),Math.min(8-2,7-3)],
    "rect-crop": [width,height,width*height],
    "aspect-fit": [1,.5].map(f => f*(360-600*360/900)),
    "raster-stride": [stride*5,(stride-7*3)*5],
    "palette-storage": [pixels,48+pixels,3*pixels],
    "frame-timing": [frames.length,frames.at(-1)!],
    "audio-quantisation": [sum,sum/errors.length],
    "calendar-weekday": [end.getUTCDate()],
    "clock-ledger": [charge(56),charge(55),charge(56)-charge(55)],
    "batch-throughput": [range(57).filter(n => duration(n)<=56).pop()!,duration(21)],
    "piecewise-shipping": [2*postage(2)-6,postage(4)-2*postage(2)],
  };
  for (const slug of keys) {
    const numbers = examples[slug].steps[2].match(/\d+(?:\.\d+)?/g)?.map(Number);
    expect(numbers,slug).toEqual(answers[slug]);
  }
});

it("partitions coverage by full group even when only one missing title matches", () => {
  const base = { band:"ט׳–י״ב", title:"בדיקה" };
  const report = workedExamples([
    {...base, subject:"א",slug:"none"},
    {...base, subject:"ב",slug:"one"},
    {...base, subject:"ב",slug:"two"},
    {...base, subject:"ב",slug:"rect-crop"},
    {...base, subject:"ג",slug:"meter-energy"},
  ])!;
  const groups = coverageGroups(report.rows);
  expect(groups.map(g => [g.key, g.rows.length])).toEqual([
    ["missing",2],["none",1],["partial",1],["complete",1],["all",3],
  ]);
  const partial = groups.find(g => g.key === "partial")!.rows;
  expect(matchingGaps(partial, "/learn/one")).toMatchObject([
    {subject:"ב", total:3, missing:2, worked:1, gaps:[{slug:"one"}]},
  ]);
  expect(partial[0].gaps).toHaveLength(2);
  expect(coverageGroups([]).every(g => !g.rows.length)).toBe(true);
});
