import { describe, expect, it } from "vitest";
import { hebrewCoverage } from "../src/lib/growth/hebrew-coverage";

const cell = {band: "א", subject: "מדעים", level: "בסיס", count: 12};
describe("Hebrew coverage in the national inventory", () => {
  it("isolates the reviewed cohort, counts a URL once per level and retains the catalog total", () => {
    const audit = hebrewCoverage([{slug:"seed"}, {slug:"tree"}, {slug:"leaf", lang:"ar"}]);
    for (const slug of ["seed", "seed", "leaf", "unknown", "tree"]) {
      audit.record({slug, band:slug === "tree" ? "גן" : "א׳"}, cell.band, cell.subject, cell.level);
    }
    const result = audit.summarize([cell, {...cell, level:"יישום"}]);
    expect(result).toMatchObject({total:2, below:2, rows:[{levels:[{hebrew:1,count:12},{hebrew:0}]}]});
  });
  it("hides complete groups and prioritizes the thinnest level", () => {
    const sheets = Array.from({length:10}, (_,i) => ({slug:String(i),band:"א"}));
    const audit = hebrewCoverage(sheets);
    sheets.forEach((row,i) => {
      audit.record(row,"א","מדעים","בסיס");
      if (i < 9) audit.record(row,"א","מדעים","יישום");
    });
    const result = audit.summarize([cell,{...cell,level:"יישום"},{...cell,subject:"אמנות"}]);
    expect(result?.below).toBe(2);
    expect(result?.rows.map(g=>g.subject)).toEqual(["אמנות","מדעים"]);
  });
  it("distinguishes missing data from an observed empty level", () => {
    expect(hebrewCoverage([]).summarize([cell])).toBeNull();
    const audit = hebrewCoverage([{slug:"seed"}]);
    expect(audit.summarize([])).toBeNull();
    audit.record({slug:"seed",band:"א׳"},"א",cell.subject,cell.level);
    expect(audit.summarize([{...cell,count:0}])).toBeNull();
  });
});
