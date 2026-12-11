import { describe, expect, it } from "vitest";
import { calendarOutlook, calendarPeriodDays, findCalendarPeriods } from "@/lib/learning/calendar-collections";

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
