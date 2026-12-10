import { expect, it } from "vitest";
import { ageReviewLabel, reviewedWorksheetBand } from "../src/lib/learning/worksheet-age-review";
import { matchWorksheet, worksheetEntries, worksheetOptions } from "../src/lib/learning/worksheet-filters";
import type { Worksheet } from "../src/lib/learning/editorial-supplement";

it("keeps a disputed edition searchable while withholding its unverified preschool assignment", () => {
  const sheet: Worksheet = {
    slug: "practice-measuring-drip-rate-18ac1ce7e7f0", title: "קצב טפטוף",
    band: "גן 3–4", level: "יישום", subjects: ["מדעים"],
    intro: "", method: "", preview: "", topic: "drip-rate",
  };
  const [row] = worksheetEntries([sheet], []);
  expect(row.band).toBe(ageReviewLabel);
  expect(matchWorksheet(row, { subject: "מדעים" })).toBe(true);
  expect(matchWorksheet(row, { band: "גן 3–4" })).toBe(false);
  expect(worksheetOptions([row]).bands).not.toContain(ageReviewLabel);
  expect(reviewedWorksheetBand({ ...sheet, band: "ו" })).toBe("ו");
  expect(reviewedWorksheetBand({ ...sheet, slug: "nursery-find-source-of-sound" })).toBe("גן 3–4");
});
