import { expect, it } from "vitest";
import { inspectionStates, sectionCoverage } from "../src/lib/growth/indexing-trend";
import { SECTIONS } from "../src/lib/seo/autopilot";

const totals = {totalUrls:100, inspected:70, indexed:39};
const sections = {
  ...Object.fromEntries(SECTIONS.map(s=>[s,{total:0, inspected:0, indexed:0}])),
  learn:{total:65, inspected:60, indexed:30},
  tools:{total:10, inspected:10, indexed:9},
  news:{total:25, inspected:0, indexed:0},
};
const states = {indexed:39, discovered:27, error:4, uninspected:30};

it("orders sections by inspected URLs without confirmation and keeps unchecked sections distinct",()=>{
  expect(sectionCoverage(sections,totals)?.map(s=>[s.label,s.pending,s.indexed,s.unconfirmed])).toEqual([
    ["שיעורים",5,30,30],["כלים ומחשבונים",0,9,1],["חדשות",25,null,null],
  ]);
  expect(inspectionStates(states,totals)?.map(s=>s.count)).toEqual([27,4]);
});
it("rejects incomplete and inconsistent breakdowns independently",()=>{
  for (const invalid of [null, {}, {...sections, extra:1}, {...sections,tools:{total:10,inspected:9,indexed:10}}, {...sections,learn:null}])
    expect(sectionCoverage(invalid,totals)).toBeNull();
  expect(sectionCoverage(sections,{...totals, inspected:69})).toBeNull();
  for (const invalid of [undefined,[],{...states,error:-1},{...states,other:1},{...states,discovered:0.5},{...states,uninspected:29,unknown:1},{...states,newState:0}])
    expect(inspectionStates(invalid,totals)).toBeNull();
  expect(inspectionStates({indexed:70,uninspected:30},{...totals,indexed:70})).toEqual([]);
});
