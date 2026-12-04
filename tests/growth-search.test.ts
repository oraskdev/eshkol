import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { searchGrowthRows } from "../src/lib/editorial/search-console";
describe("growth search data", () => {
  const paths = new Set(["/worksheets/one","/worksheets/two"]);
  const rows = [
    {keys:["https://kitaalef.com/worksheets/one","חשבון"],clicks:2,impressions:20,position:8},
    {keys:["https://kitaalef.com/worksheets/two","חשבון"],clicks:1,impressions:10,position:2},
    {keys:["https://other.example/worksheets/one","חשבון"],clicks:100,impressions:100,position:1},
    {keys:["https://kitaalef.com/worksheets/one","a@example.com"],clicks:1,impressions:1,position:1},
  ];
  it("aggregates returned query rows with weighted positions and excludes external URLs and emails", () => {
    const result=searchGrowthRows(rows,paths,true);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({name:"חשבון",clicks:3,impressions:30,ctr:10,position:6});
  });
  it("returns only canonical catalogue pages for page summaries", () => {
    expect(searchGrowthRows(rows,paths,false).map(r=>r.name)).toEqual(["/worksheets/one","/worksheets/two"]);
    expect(searchGrowthRows([],paths,false)).toEqual([]);
  });
});
