import { describe, expect, it } from "vitest";
import { findCalendarPeriods } from "@/lib/learning/calendar-collections";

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
