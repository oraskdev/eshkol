import type { Section } from "./categories";
import review from "./guide-review.json";

// Reviewed text for older magazine guides published from the editorial database.
// Each entry names a section by its position and original heading. With new text it replaces that
// section; without text it removes a section that only repeated an earlier one. An entry whose
// heading no longer matches is ignored, so a later edit in the database is never overwritten blindly.
type Change = { i: number; was: string; heading?: string; text?: string };
const guides = review as Record<string, Change[]>;

export const reviewedGuides = Object.keys(guides);

export function reviewedSections(slug: string, sections: Section[]): Section[] {
  const changes = guides[slug];
  if (!changes) return sections;
  const at = new Map(changes.map((c) => [c.i, c]));
  return sections.flatMap((section, i) => {
    const change = at.get(i);
    if (!change || change.was !== section.heading) return [section];
    return change.text ? [{ ...section, heading: change.heading ?? section.heading, text: change.text }] : [];
  });
}
