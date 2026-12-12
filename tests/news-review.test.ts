import { expect, it } from "vitest";
import { newsReview, summarizeNewsHolds } from "../src/lib/growth/news-review";

it("separates the two corroboration outcomes and hides all free text",()=>{
  const rows=summarizeNewsHolds([
    {reason:newsReview.evidence,_count:7},
    {reason:newsReview.retried+newsReview.evidence,_count:4},
    {reason:newsReview.draft,_count:2},
    {reason:newsReview.retried+newsReview.draft,_count:1},
    {reason:"untrusted private note",_count:1},
    {reason:newsReview.review,_count:2},
  ]);
  expect(rows.map(r=>r.count)).toEqual([7,4,3,2,1]);
  expect(rows[1].label).toContain("בניסיון החוזר");
  expect(JSON.stringify(rows)).not.toContain("private");
  expect(summarizeNewsHolds([])).toEqual([]);
});

it("keeps historical unknowns separate from each new failure and its retry",()=>{
  const reasons = [newsReview.declined,newsReview.structure,newsReview.resource,newsReview.safety,
    newsReview.missing,newsReview.support,newsReview.originality,newsReview.date,newsReview.draft];
  const rows = summarizeNewsHolds(reasons.flatMap(reason=>[
    {reason,_count:1},{reason:newsReview.retried+reason,_count:2},
  ]));
  expect(rows).toHaveLength(reasons.length);
  expect(rows.every(row=>row.count===3 && /[א-ת]/.test(row.label))).toBe(true);
});
