import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";

const topic = "evidence-for-revision";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g1012"));

it("offers distinct Hebrew self-assessment tasks in each upper secondary grade only", () => {
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"י׳–י״ב", subject:"מיומנויות למידה"});
  const entries = worksheetEntries();
  const pages = gradeSubjectPages().map(page => page.path);
  expect(papers).toHaveLength(6);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(entry.subjects).toEqual(["מיומנויות למידה"]);
    expect(entry.band).toBe("י׳–י״ב");
    for (const band of ["ט","אקדמיה","גן 5–6"]) expect(matchWorksheet(entry,{band})).toBe(false);
    expect(findTeachingSource(p.slug,topic)?.url).toMatch(/ies\.ed\.gov\/ncee\/wwc\/PracticeGuide\/1$/);
    const tasks = answers[p.slug as keyof typeof answers];
    expect(p.stages?.map(s => s.level)).toEqual(levels);
    expect(p.stages?.map(s => s.prompt)).toEqual(tasks.map(t => t.prompt));
    expect(p.preview).toBe(tasks[0].prompt);
    for (const task of tasks) {
      expect(task.answer.trim() && task.why.trim()).toBeTruthy();
      prompts.add(task.prompt.split(" · ")[1]);
    }
  }
  expect(prompts.size).toBe(24);
  for (const [grade, band] of [[10,"י"],[11,"יא"],[12,"יב"]] as const) {
    expect(pages).toContain(`/worksheets/grades/${grade}/study-skills`);
    const sheets = gradeSubjectSheets(band, "מיומנויות למידה", entries);
    const union = new Set<string>();
    for (const level of levels) {
      const slugs = new Set(sheets.filter(p => matchWorksheet(p,{level})).map(p=>p.slug));
      expect(slugs.size).toBeGreaterThanOrEqual(10);
      for (const p of papers) expect(slugs.has(p.slug)).toBe(true);
      slugs.forEach(id => union.add(id));
    }
    expect(union).toEqual(new Set(sheets.map(p=>p.slug)));
  }
});

it("recomputes forecast errors, revision thresholds, costs and eligibility", () => {
  const nums = (key:string) => answers[("study-"+key+"-g1012") as keyof typeof answers].map(
    task => task.answer.match(/\d+/g)?.map(Number) ?? []);
  const errors = [8-5,4-7];
  expect(nums("confidence")).toEqual([[8,5,4,7,errors[0]],[-errors[1],5+7],[(Math.abs(errors[0])+Math.abs(errors[1]))/2],[]]);
  const rates = [3/12,2/4,4/10];
  const minutes = rates.map(r=>r>=0.4?20:10);
  const revised = minutes[0]+(1/4>=0.4?20:10)+minutes[2];
  expect(nums("priority")).toEqual([rates.map(r=>r*100),[4],[...minutes,minutes.reduce<number>((a,b)=>a+b, 0)],[revised,50-revised]]);
  expect(nums("transfer")).toEqual([[5*4,30,30+5*4],[24+6*8],[(90-24)/6,90-24,24,90],[12,5,12+7*5,7]]);
  expect(nums("comparison")).toEqual([[30,9,15,7,9-7],[],[40/2],[]]);
  const result = (deadline:number) => [[3,1],[4,2],[5,3],[6,3]].map(([day,n])=>day<=deadline && n>=2);
  expect(result(4)).toEqual([false,true,false,false]);
  expect(result(5)).toEqual([false,true,true,false]);
  expect(answers["study-counterexample-g1012"][2].answer).toContain("נועם");
  expect(nums("explanation")[1]).toEqual([2]);
  expect(questions[topic][1]).toContain("נימוק");
});
