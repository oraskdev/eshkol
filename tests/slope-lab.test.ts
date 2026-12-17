import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import { slopeModel } from "../src/lib/learning/slope-lab";
import checks from "../content/completion/slope-practice-answers.json";

it("rotates 65 nonzero vectors and does not define a line at the origin", () => {
  function verify(token:string, run:number, rise:number) {
    if (!run) return expect(token).toBe("לא מוגדר");
    const [a,b=1] = token.split("/").map(Number);
    expect(a * run - b * rise).toBeCloseTo(0);
    expect(b).toBeGreaterThan(0);
  }
  expect(slopeModel(0,0)).toBeNull();
  for (let x=0; x<=5; x++) for (let y=-5; y<=5; y++) {
    if (!x && !y) continue;
    const m = slopeModel(x,y)!;
    const [u,v] = m.rotated;
    expect(x*u+y*v).toBeCloseTo(0);
    expect(x*v-y*u).toBe(x*x+y*y);
    verify(m.slope,x,y);
    verify(m.normal,u,v);
  }
  expect(slopeModel(4,2)).toMatchObject({slope:"1/2",normal:"-2"});
});

it("checks each rate or perpendicular answer by substitution and limits public data to hints", () => {
  const prompts = new Set<string>();
  for (const [slug, rows] of Object.entries(checks)) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    expect(rows).toHaveLength(24);
    const publicTasks = practicePrompts(slug);
    rows.forEach(({model,answer,sha256,target},i) => {
      const task = tasks[i];
      expect(workedTaskDigest(task)).toBe(sha256);
      expect(task.answer).toBe(answer);
      expect(publicTasks[i]).toEqual({prompt:task.prompt,hint:expect.any(String)});
      prompts.add(task.prompt);
      const [a,b,c,d,value] = model;
      const n = Number(answer);
      // First four numbers are two observations or a direction and a point.
      const [dx,dy] = slug.startsWith("slope-") ? [c-a,d-b] : [-b,a];
      if (target === "m") expect(n*dx).toBe(dy);
      else {
        expect(["x","y","b"]).toContain(target);
        const x = target === "x" ? n : value;
        const y = target === "x" ? value : n;
        expect((y-d)*dx - (x-c)*dy).toBeCloseTo(0);
      }
    });
  }
  expect(prompts.size).toBe(48);
});
