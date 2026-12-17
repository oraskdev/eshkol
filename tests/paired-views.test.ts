import {expect,it} from "vitest";
import {pairedViews} from "../src/lib/growth/paired-views";
import type {GaDay} from "../src/lib/growth/ga4";

const checked = "2026-12-03T23:30:00Z";
const date = (d:number)=> "2026-12-0"+d;
const visible = (d:number, views=30):GaDay=>({date:date(d),state:"visible",counts:{activeUsers:views?9:0,views}});
const local = (d:number)=>({day:date(d),partial:false,status:"visible",views:11,visitors:7});

it("pairs dates, preserves real zero views and never sums active users",()=>{
  expect(pairedViews([visible(1,0),visible(2)], [local(2),local(1)], checked,"UTC"))
    .toMatchObject({included:2,google:30,site:22,open:0,missing:0,hidden:0,unknown:0});
});
it("excludes a date still open in either clock and future property dates",()=>{
  expect(pairedViews([visible(3),visible(4)],[local(3),local(4)],checked,"UTC").open).toBe(2);
  expect(pairedViews([visible(3)],[{...local(3),partial:true}],checked,"Asia/Jerusalem").open).toBe(1);
});
it("keeps suppressed and absent counts out of both sums",()=>{
  const masked:GaDay={date:date(2),state:"suppressed"};
  expect(pairedViews([visible(1),masked,visible(3)],[{...local(1),status:"suppressed"},local(2)],checked,"Asia/Jerusalem"))
    .toMatchObject({included:0,different:0,largest:[],google:0,site:0,hidden:2,missing:1});
});
it("does not compare days when Google omits the property clock",()=>{
  for(const zone of [undefined,"bad/zone"])expect(pairedViews([visible(1)],[local(1)],checked,zone))
    .toMatchObject({included:0,different:0,largest:[],unknown:1});
});

it("shows offsetting discrepancies including a measured zero even when totals match", () => {
  expect(pairedViews([visible(1, 0), visible(2, 22)], [local(1), local(2)], checked, "UTC"))
    .toMatchObject({ google: 22, site: 22, different: 2, largest: [
      { date: date(2), google: 22, site: 11, delta: 11 },
      { date: date(1), google: 0, site: 11, delta: -11 },
    ] });
});

it("limits ranking to three absolute gaps and excludes exact matches and open dates", () => {
  const days = [11, 12, 6, 21, 8, 1200].map((v, i) => visible(i + 1, v));
  const result = pairedViews(days, days.map((_, i) => local(i + 1)), "2026-12-06T12:00:00Z", "UTC");
  expect(result).toMatchObject({ included: 5, open: 1, different: 4 });
  expect(result.largest.map(row => row.delta)).toEqual([10, -5, -3]);
  expect(pairedViews([visible(1, 11)], [local(1)], checked, "UTC"))
    .toMatchObject({ included: 1, different: 0, largest: [] });
});

it("excludes matching labels with shifted hours without inventing a gap", () => {
  expect(pairedViews([visible(1)], [local(1)], checked, "Asia/Jerusalem"))
    .toMatchObject({included:0, shifted:1, example:date(1), google:0, site:0, largest:[]});
});

it("keeps only aligned dates when daylight saving ends within a range", () => {
  const dates = ["2026-10-24","2026-10-25","2026-10-26"];
  const pairs = pairedViews(dates.map(date=>({...visible(1),date})),
    dates.map(day=>({...local(1),day})), checked, "Europe/London");
  expect(pairs).toMatchObject({included:1, shifted:2, google:30, site:11, largest:[{date:dates[2],delta:19}]});
});
