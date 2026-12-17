import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import { expression, intersect } from "../src/lib/learning/line-lab";
import checks from "../content/completion/systems-practice-answers.json";

it("keeps all 66 settings visible and displays exact coordinates for both equations", () => {
  const value = (token: string) => {
    const [a,b = 1] = token.split("/").map(Number);
    return a/b;
  };
  for (let m=-2; m<=3; m++) for (let b=-4; b<=6; b++) {
    const answer = intersect(m,b);
    if (m === 1) {
      expect(answer.kind).toBe(b === 1 ? "same" : "parallel");
    } else {
      if (answer.kind !== "point") throw Error("missing intersection");
      const [x,y] = answer.label.slice(1,-1).split(", ").map(value);
      expect([x,y]).toEqual([answer.x,answer.y]);
      expect(y).toBeCloseTo(x+1);
      expect(y).toBeCloseTo(m*x+b);
      expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThan(7);
    }
  }
  expect(intersect(-2,0)).toMatchObject({label:"(-1/3, 2/3)"});
  expect(expression(-1,-2)).toBe("−x − 2");
  expect(expression(0,0)).toBe("0");
});

it("verifies the 48 answers independently by substitution and pins full solutions without publishing them", () => {
  const seen = new Set<string>();
  for (const [slug, proof] of Object.entries(checks)) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    expect(proof).toHaveLength(tasks.length);
    const visible = practicePrompts(slug);
    proof.forEach(({sha256,answer,model,target},i)=>{
      const task=tasks[i];
      expect(workedTaskDigest(task)).toBe(sha256);
      expect(task.answer).toBe(answer);
      expect(visible[i]).toEqual({prompt:task.prompt,hint:expect.any(String)});
      seen.add(task.prompt);
      const [a,b,c,d,e,f] = model;
      if (target === "redundant" || target === "impossible") {
        expect(d/a).toBe(e/b);
        expect(f/c === d/a).toBe(target === "redundant");
        expect(answer).toBe("0");
      } else {
        const x = target === "x" ? Number(answer) : (c-b*Number(answer))/a;
        const y = (c-a*x)/b;
        expect(a/b).not.toBe(d/e);
        expect(d*x+e*y).toBeCloseTo(f);
        expect(target === "x" ? x : y).toBe(Number(answer));
      }
    });
  }
  expect(seen.size).toBe(48);
});
