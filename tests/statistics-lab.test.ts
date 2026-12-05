import { describe, expect, it } from "vitest";
import { evaluateTool, findTool } from "../src/lib/learning/tool-catalog";
const run = (slug: string, values: number[]) => evaluateTool(findTool("tool-"+slug)!,values.join(","));

describe("statistics lab", () => {
  it("preserves median deviations under translation and changes them under scaling", () => {
    expect(run("absolute-median-spread",[2,4,8,12,14])).toContain("הוא 4.");
    expect(run("absolute-median-spread",[-8,-6,-2,2,4])).toContain("הוא 4.");
    expect(run("absolute-median-spread",[4,8,16,24,28])).toContain("הוא 8.");
  });
  it("combines the original counts and checks group sizes", () => {
    expect(run("combined-group-rate",[8,10,12,30])).toContain("שהם 50%.");
    expect(run("combined-group-rate",[2,2,1,1])).toContain("שהם 100%.");
    expect(()=>run("combined-group-rate",[1,0,1,10])).toThrow();
    expect(()=>run("combined-group-rate",[10,9,1,10])).toThrow();
  });
  it("reconciles the disjoint survey regions", () => {
    expect(run("survey-overlap",[30,18,11,6])).toContain("אף אחת: 7.");
    expect(run("survey-overlap",[5,5,5,5])).toContain("לפחות אחת: 5 (100%)");
    expect(()=>run("survey-overlap",[10,8,8,1])).toThrow();
    expect(()=>run("survey-overlap",[10,1,3,2])).toThrow();
  });
  it("matches exhaustive ordered pairs for every marked count through size twelve", () => {
    for (let n=2;n<=12;n++) for(let marked=0;marked<=n;marked++) {
      let wins=0;
      for(let a=0;a<n;a++) for(let b=0;b<n;b++) if(a!==b && (a<marked || b<marked)) wins++;
      const expected=(100*wins/(n*(n-1))).toLocaleString("he-IL",{maximumFractionDigits:3});
      expect(run("two-draws-without-replacement",[n,marked])).toContain("הכולל: "+expected+"%.");
    }
    expect(()=>run("two-draws-without-replacement",[1,0])).toThrow();
    expect(()=>run("two-draws-without-replacement",[4,1.5])).toThrow();
  });
});
