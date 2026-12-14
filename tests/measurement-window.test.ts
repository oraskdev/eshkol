import { expect, it } from "vitest";
import { measurementWindow } from "../src/lib/growth/measurement-window";

it("identifies identical UTC boundaries even over New Year", () => {
  const result = measurementWindow("2026-12-31", "UTC");
  expect(result?.same).toBe(true);
  expect(result?.google).toEqual(["2026-12-31T00:00:00.000Z","2027-01-01T00:00:00.000Z"]);
  expect(result?.google).toEqual(result?.site);
});

it("matches the property date against the UTC day in Israeli winter and summer", () => {
  const result = measurementWindow("2026-12-01","Asia/Jerusalem");
  expect(result?.google).toEqual(["2026-11-30T22:00:00.000Z","2026-12-01T22:00:00.000Z"]);
  expect(result?.overlapMinutes).toBe(1320);
  expect(measurementWindow("2026-07-01","Asia/Jerusalem")?.overlapMinutes).toBe(1260);
});

it("measures both boundaries on the days the clocks change", () => {
  expect(measurementWindow("2026-03-08","America/New_York"))
    .toMatchObject({propertyMinutes:1380, overlapMinutes:1140, same:false});
  expect(measurementWindow("2026-11-01","America/New_York"))
    .toMatchObject({propertyMinutes:1500, overlapMinutes:1200, same:false});
});

it("handles non-hour offsets and missing midnight", () => {
  expect(measurementWindow("2026-01-01","Asia/Kathmandu")?.overlapMinutes).toBe(1095);
  expect(measurementWindow("2018-11-04","America/Sao_Paulo")?.propertyMinutes).toBe(1380);
});

it("does not manufacture intervals for unreported clocks or nonexistent dates", () => {
  for (const zone of [undefined, "", "bad/zone"]) expect(measurementWindow("2026-01-01", zone)).toBeNull();
  expect(measurementWindow("2026-02-29", "UTC")).toBeNull();
  expect(measurementWindow("2011-12-30", "Pacific/Apia")).toBeNull();
});
