import {expect,it} from "vitest";
import {canRetryEvidence,evidenceReason,evidenceRows,newsReview,topicalHoldRows} from "../src/lib/growth/news-review";
import {newsWindow,topicalNewsCounts,prefix,heldNewsBySource} from "../src/lib/growth/news-window";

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
  expect(counts).toEqual({topical:4,topicalUnattempted:1,topicalHeld:2,topicalOtherState:1,topicalHold_other:1,topicalHold_exhausted:1,evidenceCheck_legacy:1});
  expect(topicalHoldRows(counts)).toEqual([{label:"המקור לא אומת גם בניסיון החוזר",count:1},{label:"סיבה אחרת",count:1}]);
  expect(topicalHoldRows({})).toEqual([]);
});

it("counts only the latest held checks, without making unknown or exhausted failures retryable", () => {
  const reason = evidenceReason("published");
  expect(canRetryEvidence(reason)).toBe(true);
  const reasons = [reason, newsReview.retried + reason, newsReview.evidence, reason + " unknown", newsReview.retried + newsReview.retried + reason];
  for (const i of [1, 3, 4]) expect(canRetryEvidence(reasons[i])).toBe(false);
  const records = reasons.map((_, i) => ({key: String(i), title: "Inviting students to compare two maps"}));
  const counts = topicalNewsCounts(records, new Map(reasons.map((reason, i) => [prefix + i, {state:"HOLD", reason}])));
  expect(counts).toMatchObject({topicalHeld:5, topicalHold_exhausted:1, topicalHold_evidence:2, topicalHold_other:2});
  expect(evidenceRows(counts)).toEqual([
    {label:"מועד הפרסום בעמוד לא אומת",count:2},
    {label:"בעת הבדיקה לא נשמר פירוט",count:1},
  ]);
});

const source = "press-achva-ac-il";
const topic = (key: string, feed = source) => ({ key, source: feed, title: "Teaching resources for students" });
const held = (reason: string) => ({state: "HOLD", reason});

it("orders the current source backlog by held count and separates checks from totals", () => {
  const records = [topic("1","press-beitberl-ac-il"),topic("2"),topic("3"),topic("4")];
  const rows = heldNewsBySource(records, new Map([
    [prefix+"1", held(newsReview.draft)],
    [prefix+"2", held(newsReview.retried + evidenceReason("published"))],
    [prefix+"3", held(newsReview.evidence)],
    [prefix+"4", {state:"RUNNING",reason:newsReview.draft}],
  ]));
  expect(rows.map(r => [r.held, r.topical, r.exhausted])).toEqual([[2,3,1],[1,1,0]]);
  expect(rows[0].checks.map(r => r.count)).toEqual([1,1]);
  expect(rows[1].checks).toEqual([]);
  expect(rows[0].reasons.reduce((n, r) => n+r.count,0)).toBe(2);
});

it("never forwards free text, record ids, unknown feeds or untrusted reasons", () => {
  const rows = heldNewsBySource([topic("private-key"),topic("x","private-feed")], new Map([
    [prefix+"private-key",held("private-note")],[prefix+"x",held(newsReview.evidence)],
  ]));
  expect(rows).toHaveLength(1);
  expect(rows[0].reasons).toEqual([{label:"סיבה אחרת",count:1}]);
  expect(JSON.stringify(rows)).not.toMatch(/private|Teaching|press-|https:/);
});

it("omits unrelated, restricted, unattempted and retry-only sources", () => {
  expect(heldNewsBySource([{...topic("a"),title:"War in the classroom"},topic("b"),topic("c")],new Map([
    [prefix+"a",held(newsReview.evidence)], [prefix+"b",{state:"RETRY",reason:newsReview.draft}],
    [prefix+"orphan",held(newsReview.draft)],
  ]))).toEqual([]);
  expect(heldNewsBySource([],new Map())).toEqual([]);
});
