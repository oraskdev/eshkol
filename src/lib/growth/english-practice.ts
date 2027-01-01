import type { Resource } from "../learning/catalog";
import { englishExplanations } from "../learning/english-explanations";
import { explanations } from "../learning/explanations";

type Lesson = Pick<Resource, "slug" | "subject" | "band" | "lang" | "title">;
type Group = {
  band: string;
  lang: "he" | "ar" | "ru";
  total: number;
  worked: number;
  interactive: number;
  gaps: { slug: string; title: string; worked: boolean }[];
};

// Use the same two registries as /learn/[slug]. One public URL belongs to
// one published band, even when the band spans several grades.
export function englishPractice(lessons: readonly Lesson[]) {
  const seen = new Set<string>();
  const groups = new Map<string, Group>();
  let worked = 0;
  let interactive = 0;
  for (const { slug, title, band, subject, lang = "he" } of lessons) {
    if (subject !== "אנגלית" || seen.has(slug)) continue;
    seen.add(slug);
    const key = JSON.stringify([band, lang]);
    const row: Group = groups.get(key) ?? { band, lang, total: 0, worked: 0, interactive: 0, gaps: [] };
    const example = Object.hasOwn(englishExplanations, slug) ? englishExplanations[slug] : undefined;
    const hasSteps = !!example || Object.hasOwn(explanations, slug);
    row.total++;
    if (hasSteps) {
      row.worked++;
      worked++;
    }
    if (example?.choice) {
      row.interactive++;
      interactive++;
    } else {
      row.gaps.push({ slug, title, worked: hasSteps });
    }
    groups.set(key, row);
  }
  if (!seen.size) return null;
  const rows = [...groups.values()].sort((a, b) =>
    b.gaps.length - a.gaps.length || a.band.localeCompare(b.band, "he") || a.lang.localeCompare(b.lang));
  return { total: seen.size, worked, interactive, rows };
}
