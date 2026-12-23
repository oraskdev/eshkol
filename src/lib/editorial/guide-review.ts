import type { Section } from "./categories";
import review from "./guide-review.json";

// Reviewed text for older magazine guides published from the editorial database.
// A section change names the section by its position and original heading. With new text or a new
// heading it replaces that part; with neither it removes a section that only repeated an earlier one.
// A change whose heading no longer matches is ignored, so a later edit is never overwritten blindly.
type Change = { i: number; was: string; heading?: string; text?: string };
export type GuideReview = { title?: string; intro?: string; sections?: Change[] };
const guides = review as Record<string, GuideReview>;

export function reviewedSections(slug: string, sections: Section[]): Section[] {
  const changes = guides[slug]?.sections;
  if (!changes) return sections;
  const at = new Map(changes.map((c) => [c.i, c]));
  return sections.flatMap((section, i) => {
    const change = at.get(i);
    if (!change || change.was !== section.heading) return [section];
    if (!change.text && !change.heading) return [];
    return [{ ...section, heading: change.heading ?? section.heading, text: change.text ?? section.text }];
  });
}

/** A guide row, or part of one, with its reviewed title and intro. News rows have no entry and pass through. */
export function reviewedGuide<T extends { slug: string; title: string; intro?: string }>(row: T): T {
  const guide = guides[row.slug];
  if (!guide?.title && !guide?.intro) return row;
  return { ...row, title: guide.title ?? row.title, ...(row.intro === undefined ? {} : { intro: guide.intro ?? row.intro }) };
}

/** Guides whose reviewed title or intro contains the search words; the database still holds the old wording. */
export const reviewedGuidesMatching = (q: string) =>
  Object.entries(guides).filter(([, g]) => g.title?.includes(q) || g.intro?.includes(q)).map(([slug]) => slug);
