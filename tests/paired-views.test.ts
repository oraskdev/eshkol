import {expect,it} from "vitest";
import {pairedViews} from "../src/lib/growth/paired-views";
import type {GaDay} from "../src/lib/growth/ga4";

const checked = "2026-12-03T23:30:00Z";
const date = (d:number)=> "2026-12-0"+d;
const visible = (d:number, views=30):GaDay=>({date:date(d),state:"visible",counts:{activeUsers:views?9:0,views}});
const local = (d:number)=>({day:date(d),partial:false,status:"visible",views:11,visitors:7});

it("pairs dates, preserves real zero views and never sums active users",()=>{
  expect(pairedViews([visible(1,0),visible(2)], [local(2),local(1)], checked,"UTC"))
    .toEqual({included:2,google:30,site:22,open:0,missing:0,hidden:0,unknown:0});
});
it("excludes a date still open in either clock and future property dates",()=>{
  expect(pairedViews([visible(3),visible(4)],[local(3),local(4)],checked,"UTC").open).toBe(2);
  expect(pairedViews([visible(3)],[{...local(3),partial:true}],checked,"Asia/Jerusalem").open).toBe(1);
});
it("keeps suppressed and absent counts out of both sums",()=>{
  const masked:GaDay={date:date(2),state:"suppressed"};
  expect(pairedViews([visible(1),masked,visible(3)],[{...local(1),status:"suppressed"},local(2)],checked,"Asia/Jerusalem"))
    .toMatchObject({included:0,google:0,site:0,hidden:2,missing:1});
});
it("does not compare days when Google omits the property clock",()=>{
  for(const zone of [undefined,"bad/zone"])expect(pairedViews([visible(1)],[local(1)],checked,zone))
    .toMatchObject({included:0,unknown:1});
});
