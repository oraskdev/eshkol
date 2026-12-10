// These editions require timed counts or numerical dimensions. Keep their public URLs
// available while the original preschool assignment is under curriculum review.
const preschoolReviews = new Set([
  "practice-measuring-drip-rate-18ac1ce7e7f0",
  "practice-big-small-nest-59051d6a4e38",
  "practice-big-small-nest-a7615378ab26",
]);

export const ageReviewLabel = "התאמת הגיל בבדיקה";

export function reviewedWorksheetBand(worksheet: { slug: string; band: string }) {
  return worksheet.band === "גן 3–4" && preschoolReviews.has(worksheet.slug)
    ? ageReviewLabel
    : worksheet.band;
}
