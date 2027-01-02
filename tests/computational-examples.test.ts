import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { explanations } from "../src/lib/learning/explanations";
import examples from "../src/lib/learning/computational-examples.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedExamples, exampleRows } from "../src/lib/growth/worked-examples";
import { gapSearchKey, matchingGaps } from "../src/lib/growth/gap-search";

it("keeps all 20 worked problems on their exact published lessons", () => {
  const texts = new Set<string>();
  expect(Object.keys(examples)).toHaveLength(20);
  for (const [slug, example] of Object.entries(examples)) {
    const lesson = resources.find(r => r.slug === slug)!;
    expect(lesson).toMatchObject({subject:"חשיבה חישובית", band:"ט׳–י״ב"});
    expect(lesson.lang ?? "he").toBe("he");
    expect(explanations[slug]).toEqual(example);
    expect(measurementRevisions["/learn/" + slug]! >= "2027-01-02").toBe(true);
    expect(example.steps).toHaveLength(3);
    for (const text of [example.title, example.problem, ...example.steps, example.check]) {
      expect(text).toMatch(/[א-ת]/);
      expect(texts.has(text)).toBe(false);
      texts.add(text);
    }
  }
});

it("checks the final steps with separate calculations and traces", () => {
  const state = "00111011";
  const inventory = [-6, 4, -7, 12];
  const stock = inventory.reduce<number[]>((a, n) => [...a, a[a.length - 1] + n], [0]);
  const lengthOf = (s:string) => Array.from(s).length;
  const pairs = [[0,2,1,0],[2,0,0,1],[1,0,0,3],[0,1,3,0]];
  const text = "אבאבאבא";
  const answers: Record<keyof typeof examples, number> = {
    "quotient-buckets": Math.floor(143 / 12),
    "integer-thresholds": Array.from({length:28}, (_,i) => i).find(i => i*3 > 27*2)!,
    "overlap-interval": Math.min(17*60+10,17*60+35)-Math.max(15*60+45,16*60+50),
    "half-open-seats": new Set([...Array.from({length:15},(_,i)=>i+31),...Array.from({length:12},(_,i)=>i+46)]).size,
    "moving-baseline": [15,18,21].reduce((a,b)=>a+b)/3,
    "run-changes": [...state].filter((s,i)=>i>0 && state[i-1]!==s).length,
    "prefix-balances": -Math.min(...stock),
    "finite-differences": 2*5**2+5+2,
    "set-containment": ["compass","map","light","whistle"].filter(x=>!new Set(["light","light","map","compass","book"]).has(x)).length,
    "parity-toggles": [15,8,11].filter((n,i)=>((n+[1,0,1][i])%2)===1).length,
    "bit-masks": 13 & 10,
    "binary-capacity": Math.ceil(Math.log2(33)),
    "string-rotation": 8 % lengthOf("מחשבים"),
    "mirror-strings": Math.floor(lengthOf("אב בא")/2),
    "set-symmetric": ["chess","drawing","photo","music","swimming"].filter(x=>
      ["chess","drawing","photo"].includes(x)!==["photo","music","chess","swimming"].includes(x)).length,
    "inventory-multiset": Math.max(0,3*2-5)+Math.max(0,2*2-6),
    "sliding-substrings": [...text].filter((_,i)=>text.startsWith("אבא",i)).length,
    "table-transpose": [[7,4],[9,6],[5,8]].reduce((n,row)=>n+row[0],0),
    "matrix-triangle": pairs.flat().reduce((s,x)=>s+x)/2,
    "greedy-coins": 3 - 10/5,
  };
  for (const slug of Object.keys(answers) as (keyof typeof answers)[]) {
    if (slug === "set-containment") {
      expect(answers[slug]).toBe(1);
      expect(examples[slug].steps[2]).toContain("חסר סוג אחד בלבד");
      continue;
    }
    expect(examples[slug].steps[2].match(/\d+/g)?.map(Number),slug).toContain(answers[slug]);
  }
  expect(examples["quotient-buckets"].steps[2]).toContain("במקום מספר " + 143%12);
  let word = "מחשבים";
  for (let i = 0; i < 8; i++) word = word.slice(1) + word[0];
  expect(examples["string-rotation"].steps[2]).toContain(word);
});

it("matches partial multilingual titles and exact public links without changing the report or CSV", () => {
  const base = {subject:"בדיקה",band:"ט׳–י״ב"};
  const report = workedExamples([
    {...base, slug:"sample", title:"מַעֲבָר בין מצבים"},
    {...base, slug:"sample-two", title:"מיקום"},
    {...base, slug:"extra", title:"شجرة", lang:"ar"},
    {...base, slug:"other", title:"Число", lang:"ru"},
    {...base, slug:"bit-masks", title:"סיביות"},
  ])!;
  const csv = exampleRows(report);
  const search = (s:string) => matchingGaps(report.rows, gapSearchKey(s));
  const matches = (s:string) => search(s).flatMap(r=>r.gaps.map(g=>g.slug));
  expect(matches("מעבר  בין")).toEqual(["sample"]);
  expect(matches("شَجَرَة")).toEqual(["extra"]);
  expect(matches("число")).toEqual(["other"]);
  expect(matches("SAMPLE")).toEqual(["sample","sample-two"]);
  expect(matches("https://kitaalef.com/learn/sample?view=1#part")).toEqual(["sample"]);
  expect(matches("/learn/sample/")).toEqual(["sample"]);
  expect(matches("סיביות")).toEqual([]);
  expect(matches("https://example.org/learn/sample")).toEqual([]);
  expect(search("מיקום")[0]).toMatchObject({missing:2,worked:1,total:3});
  expect(search(" ")).toBe(report.rows);
  expect(exampleRows(report)).toEqual(csv);
});
