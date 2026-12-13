import { expect, it } from "vitest";
import { searchMetric, searchValue } from "../src/lib/gsc/metric";

const base = { clicks: 1, impressions: 80, ctr: 1 / 80, position: 8.5 };
const none = { clicks: 0, impressions: 0, ctr: 0, position: 0 };

it("keeps an absent period separate from a measured zero", () => {
  for (const key of ["clicks","impressions","ctr","position"] as const) {
    expect(searchMetric(key, null, base).value).toBe("—");
    expect(searchMetric(key, base, null).hint).toBe("אין נתון להשוואה");
  }
  expect(searchMetric("clicks", none, base)).toEqual({ value: "0", hint: "ירידה של 100.0% · קודם 1" });
  expect(searchMetric("clicks", base, none).hint).toBe("שיפור של 1 · קודם 0");
  expect(searchMetric("impressions", base, base).hint).toContain("ללא שינוי");
});

it("reports CTR in points with a percentage baseline only where impressions exist", () => {
  const zero = { ...base, clicks: 0, ctr: 0 };
  expect(searchMetric("ctr", zero, base)).toEqual({ value: "0.00%", hint: "ירידה של 1.25 נקודות אחוז · קודם 1.25%" });
  expect(searchMetric("ctr", base, zero).hint).toContain("שיפור של 1.25");
  expect(searchValue("ctr", none)).toBe("—");
  expect(searchMetric("ctr", none, base).hint).not.toContain("ירידה");
});

it("never announces a ranking improvement without two measured positions", () => {
  for (const row of [none, { ...base, impressions: 0 }, { ...base, position: 0 }, { ...base, position: NaN }]) {
    expect(searchValue("position", row)).toBe("—");
    expect(searchMetric("position", row, base).hint).not.toContain("שיפור");
    expect(searchMetric("position", base, row).hint).toBe("אין נתון להשוואה");
  }
  expect(searchMetric("position", { ...base, position: 6 }, base).hint).toBe("שיפור של 2.5 מקומות · קודם 8.5");
  expect(searchMetric("position", { ...base, position: 10 }, base).hint).toContain("ירידה של 1.5");
});
