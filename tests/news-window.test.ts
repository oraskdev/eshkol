import {expect,it} from "vitest";
import {newsReview,topicalHoldRows} from "../src/lib/growth/news-review";
import {newsWindow,topicalNewsCounts,prefix} from "../src/lib/growth/news-window";

it("restricts the dashboard to the publication input window",()=>{
  const now = new Date("2026-12-13T11:12:00Z");
  const args = newsWindow(now);
  expect(args.where.source.in).toContain("press-achva-ac-il");
  expect(args).toMatchObject({where:{status:"REVIEW_REQUIRED",eventAt:{gte:new Date("2026-12-06T11:12:00Z"),lte:now}},take:250,orderBy:{eventAt:"desc"}});
});
it("matches holds to current topics and exposes only known labels and counts",()=>{
  const records=["a","b","c","d"].map(key=>({key,title:"Inviting students to compare two maps"}));
  const counts=topicalNewsCounts(records,new Map([
    [prefix+"orphan",{state:"HOLD",reason:newsReview.draft}],
    [prefix+"b",{state:"HOLD",reason:"internal detail"}],
    [prefix+"c",{state:"RETRY",reason:newsReview.processing}],
    [prefix+"d",{state:"HOLD",reason:newsReview.retried+newsReview.evidence}],
  ]));
  expect(counts).toEqual({topical:4,topicalUnattempted:1,topicalHeld:2,topicalOtherState:1,topicalHold_other:1,topicalHold_exhausted:1});
  expect(topicalHoldRows(counts)).toEqual([{label:"המקור לא אומת גם בניסיון החוזר",count:1},{label:"סיבה אחרת",count:1}]);
  expect(topicalHoldRows({})).toEqual([]);
});
