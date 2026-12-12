import { expect, it } from "vitest";
import { growthPeriod } from "../src/lib/growth/period";
import { dailyTrafficRows, trafficDays } from "../src/lib/growth/traffic-days";

const now = new Date("2026-03-02T08:00:00Z");
const range = growthPeriod({from:"2026-02-26", to:"2026-03-02"}, now);
const count = (day:string, views:number, visitors = 5) => ({day, views, visitors});

it("retains UTC gaps, omits small counts and excludes partial days from peak selection", () => {
  const result = trafficDays(range, [
    count("2026-02-26",17), count("2026-02-28",113,4),
    count("2026-03-01",17), count("2026-03-02",21), count("2026-03-03",91),
  ]);
  expect(result.days.map(d => d.views)).toEqual([17,null,null,17,21]);
  expect(result.days[1].status).toBe("missing");
  expect(result.days[2]).toMatchObject({status:"suppressed",visitors:null});
  expect(result.days.map(d => d.partial)).toEqual([false,false,false,false,true]);
  expect(result.scale).toBe(21);
  expect(result.peaks.map(d=>d.day)).toEqual(["2026-02-26","2026-03-01"]);
});

it("requires at least two visible complete days and never treats a gap as zero", () => {
  const yesterday = growthPeriod({d:"yesterday"},now);
  expect(trafficDays(yesterday, [count("2026-03-01",37)]).peaks).toEqual([]);
  expect(trafficDays(yesterday, []).days[0]).toMatchObject({views:null,partial:false});
  expect(trafficDays(growthPeriod({d:"1"},now), []).days[0].partial).toBe(true);
});

it("exports the same UTC slots as the chart, including gaps but no small counts", () => {
  expect(dailyTrafficRows(range, [
    count("2026-02-26", 23, 4), count("2026-03-01", 7), count("2026-03-02", 6, 2),
  ])).toEqual([
    ["daily","2026-02-26","","",5,"suppressed","closed"],
    ["daily","2026-02-27","","",5,"missing","closed"],
    ["daily","2026-02-28","","",5,"missing","closed"],
    ["daily","2026-03-01",7,5,5,"visible","closed"],
    ["daily","2026-03-02","","",5,"suppressed","partial"],
  ]);
});
