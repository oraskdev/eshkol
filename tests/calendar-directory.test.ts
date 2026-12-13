import { describe, expect, it } from "vitest";
import { calendarReview } from "@/lib/growth/calendar-review";
import { calendars, calendarWindow, calendarOutlook, calendarPeriodDays, findCalendarPeriods } from "@/lib/learning/calendar-collections";

const calendar = {
  slug: "example",
  title: "המכללה לאמנות",
  scope: "פעילות הקמפוס",
  note: "מועדים להדגמה בלבד",
  source: "https://example.org",
  dates: [
    ["הרשמה לתערוכה", "2028-02-28", "2028-02-29"],
    ["פתיחת תערוכה", "2028-03-03", "2028-03-03"],
  ] as [string, string, string][],
};

describe("institution calendar search", () => {
  it("keeps both ends of a period and combines institution and event terms", () => {
    for (const day of ["2028-02-28", "2028-02-29"]) {
      const found = findCalendarPeriods([calendar], "אָמָּנוּת הרשמה", day);
      expect(found.results[0]?.periods).toEqual([calendar.dates[0]]);
    }
    expect(findCalendarPeriods([calendar], "הרשמה", "2028-03-03").results).toEqual([]);
    expect(findCalendarPeriods([calendar], "", "2028-03-03").results[0].periods).toEqual([calendar.dates[1]]);
  });

  it("rejects rolled-over dates and preserves the unfiltered list", () => {
    expect(findCalendarPeriods([calendar], "", "2027-02-29")).toEqual({ invalidDate: true, results: [] });
    expect(findCalendarPeriods([calendar], "", "").results).toEqual([{ calendar, periods: [] }]);
  });
});

it("keeps all active and tied next periods, even when the calendar is unsorted", () => {
  const dates: Parameters<typeof calendarOutlook>[0] = [
    ["late", "2027-03-15", "2027-03-19"], ["ends today", "2027-03-01", "2027-03-05"],
    ["next", "2027-03-08", "2027-03-10"], ["today", "2027-03-05", "2027-03-05"],
    ["also next", "2027-03-08", "2027-03-08"],
  ];
  expect(calendarOutlook(dates, "2027-03-05")).toEqual({ active: [1, 3], next: [2, 4], nextStart: "2027-03-08", nextChange: "2027-03-06", previousChange: "2027-03-01" });
  expect(calendarOutlook(dates, "2027-03-20")).toEqual({ active: [], next: [], nextStart: undefined, nextChange: undefined, previousChange: "2027-03-15" });
});

it("moves from the inclusive last day to the first change, including across a leap day", () => {
  expect(calendarOutlook(calendar.dates, "2028-02-27").nextChange).toBe("2028-02-28");
  expect(calendarOutlook(calendar.dates, "2028-02-29").nextChange).toBe("2028-03-01");
  expect(calendarOutlook(calendar.dates, "2028-03-03").nextChange).toBe("2028-03-04");
  expect(calendarOutlook(calendar.dates, "2028-03-04").nextChange).toBeUndefined();
});


it("moves back across a leap day and stops at the first boundary", () => {
  expect(calendarOutlook(calendar.dates, "2028-03-04").previousChange).toBe("2028-03-03");
  expect(calendarOutlook(calendar.dates, "2028-03-01").previousChange).toBe("2028-02-28");
  expect(calendarOutlook(calendar.dates, "2028-02-28").previousChange).toBeUndefined();
});

it("counts both ends of the published period, including leap days and clock changes", () => {
  expect(calendarPeriodDays("2027-01-04", "2027-01-04")).toBe(1);
  expect(calendarPeriodDays("2028-02-28", "2028-03-01")).toBe(3);
  expect(calendarPeriodDays("2027-03-25", "2027-03-29")).toBe(5);
});


it("clips overlapping periods, preserves table links and counts shared days once",()=>{
  const dates: Parameters<typeof calendarWindow>[0]=[
    ["later","2028-03-03","2028-03-07"], ["early","2028-02-24","2028-02-29"],
    ["leap","2028-02-29","2028-03-01"], ["same","2028-02-29","2028-02-29"],
  ];
  const window=calendarWindow(dates,"2028-02-28","2028-03-04")!;
  expect(window.days).toBe(6);
  expect(window.covered).toBe(5);
  expect(window.periods.map(p=>p.index)).toEqual([1,2,3,0]);
  expect(window.periods[0].start).toBe("2028-02-28");
  expect(window.periods[3].end).toBe("2028-03-04");
  expect(calendarWindow(dates,"2028-03-02","2028-03-02")?.covered).toBe(0);
  expect(calendarWindow(dates,"2028-02-29","2028-02-29")?.covered).toBe(1);
  expect(calendarWindow(dates,"2028-03-04","2028-02-28")).toBeNull();
  expect(calendarWindow(dates,"2027-02-29","2028-02-28")).toBeNull();
  expect(calendarWindow(dates,["2027-02-28"],"2028-02-28")).toBeNull();
});

it("keeps active and upcoming calendars off the review list and sorts by actual last end",()=>{
  const copy = {...calendar,slug:"earlier",dates:calendar.dates.slice(0,1)};
  const unsorted = {...calendar,dates:[...calendar.dates].reverse()};
  expect(calendarReview([copy,unsorted],"2028-02-29").active).toBe(2);
  expect(calendarReview([copy,unsorted],"2028-03-01").upcoming).toBe(1);
  expect(calendarReview([copy,unsorted],"2028-03-04").past.map(row=>row.end)).toEqual(["2028-03-03","2028-02-29"]);
});

it("preserves exam gaps, overlapping breaks and different registration deadlines in the US schedules",()=>{
  const at=(prefix:string,start:string,end=start)=>calendarWindow(calendars.find(c=>c.slug.startsWith(prefix))!.dates,start,end)!;
  expect(at("uw-madison-","2026-12-13").periods.map(p=>p.index)).toEqual([4]);
  expect(at("ut-austin-","2027-05-02").covered).toBe(0);
  expect(at("penn-state-","2027-03-06","2027-03-08")).toMatchObject({covered:3,periods:[{index:8},{index:9}]});
  expect(at("upenn-","2027-02-02").covered).toBe(1);
  expect(at("rice-undergraduate-","2027-04-24","2027-04-27").covered).toBe(4);
});

it("finds directory periods touching either edge, spanning the window or inside it", () => {
  const search = (start: string, end: string, q = "") =>
    findCalendarPeriods([calendar], q, start, end).results[0]?.periods;
  expect(search("2028-02-29", "2028-03-03")).toEqual(calendar.dates);
  expect(search("2028-02-27", "2028-03-04", "אמנות פתיחת")).toEqual([calendar.dates[1]]);
  expect(search("2028-02-29", "2028-02-29")).toEqual([calendar.dates[0]]);
  expect(search("2028-03-01", "2028-03-02")).toBeUndefined();
});

it("rejects missing, reversed and impossible directory dates", () => {
  for (const [start, end] of [["", "2028-03-01"], ["2028-03-02", "2028-03-01"], ["2028-02-28", "2028-02-30"]]) {
    expect(findCalendarPeriods([calendar], "", start, end)).toEqual({ invalidDate: true, results: [] });
  }
});

it("returns exact unlisted runs before, between and after overlapping events", () => {
  const window = calendarWindow([
    ["B", "2028-03-03", "2028-03-03"],
    ["A", "2028-02-27", "2028-02-28"],
    ["part", "2028-02-27", "2028-02-27"],
    ["C", "2028-03-04", "2028-03-04"],
  ], "2028-02-26", "2028-03-05")!;
  expect(window.gaps).toEqual([
    { start: "2028-02-26", end: "2028-02-26" },
    { start: "2028-02-29", end: "2028-03-02" },
    { start: "2028-03-05", end: "2028-03-05" },
  ]);
  expect(window.covered).toBe(4);
  expect(calendarWindow([], "2026-12-31", "2027-01-02")?.gaps)
    .toEqual([{ start: "2026-12-31", end: "2027-01-02" }]);
  expect(calendarWindow(calendar.dates, "2028-02-28", "2028-02-29")?.gaps).toEqual([]);
});

it("partitions every published calendar window into listed and unlisted days", () => {
  for (const { dates } of calendars) {
    const window = calendarWindow(dates, "2026-12-01", "2027-01-31")!;
    let listed = 0;
    for (let i = 0; i < window.days; i++) {
      const day = new Date(Date.UTC(2026, 11, i + 1)).toISOString().slice(0, 10);
      const active = dates.some(([, start, end]) => start <= day && day <= end);
      if (active) listed++;
      const gaps = window.gaps.filter(g => g.start <= day && day <= g.end);
      if (gaps.length !== Number(!active)) throw new Error("Unexpected gap on " + day);
    }
    expect(window.covered).toBe(listed);
  }
});

it("distinguishes academic years in search results and schedule captions", () => {
  expect(new Set(calendars.map(c => c.title)).size).toBe(calendars.length);
  for (const c of calendars.filter(c => c.slug.endsWith("-5788"))) {
    expect(c.year, c.slug).toMatch(/תשפ״ח|2027.2028/);
  }
});

it("distinguishes the Hebrew University academic years and links each to the other", () => {
  const years = calendars.filter(c => ["huji-5787", "huji-5788"].includes(c.slug));
  expect(years).toHaveLength(2);
  for (const year of years) {
    const other = years.find(c => c !== year)!;
    expect(year.adjacentYear).toBe(other.slug);
    const start = year.dates[0][1].slice(0, 4);
    const label = start + "–" + (Number(start) + 1);
    expect(year.title).toContain(label);
    expect(year.scope).toContain(label);
  }
});
