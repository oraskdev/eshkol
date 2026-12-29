type Cell = { band: string; subject: string; level: string; count: number };
type Paper = { slug: string; band: string; subjects: string[]; levels: string[] };

// Reuse the eligibility and age checks from the national inventory. Only static
// originals have a reviewed language field (untagged originals default to Hebrew).
export function hebrewCoverage(originals: { slug: string; lang?: string }[]) {
  const hebrew = new Set(originals.filter(p => !p.lang || p.lang === "he").map(p => p.slug));
  const counts = new Map<string, Set<string>>();
  const key = (band: string, subject: string, level: string) => JSON.stringify([band, subject, level]);

  function record(paper: Pick<Paper, "slug" | "band">, band: string, subject: string, level: string) {
    if (!hebrew.has(paper.slug) || paper.band === "גן") return;
    const id = key(band, subject, level);
    const urls = counts.get(id) ?? new Set<string>();
    urls.add(paper.slug);
    counts.set(id, urls);
  }

  function summarize(cells: Cell[]) {
    if (!cells.length || !hebrew.size) return null;
    const groups = new Map<string, { band: string; subject: string; levels: (Cell & { hebrew: number })[] }>();
    let below = 0;
    for (const cell of cells) {
      const { band, subject, level } = cell;
      const n = counts.get(key(band, subject, level))?.size ?? 0;
      if (n > cell.count) return null;
      if (n >= 10) continue;
      const id = JSON.stringify([band, subject]);
      if (!groups.has(id)) groups.set(id, { band, subject, levels: [] });
      groups.get(id)!.levels.push({ ...cell, hebrew: n });
      below++;
    }
    const minimum = (group: { levels: { hebrew: number }[] }) => Math.min(...group.levels.map(l => l.hebrew));
    const rows = [...groups.values()].sort((a, b) => minimum(a) - minimum(b) || b.levels.length - a.levels.length);
    return { rows, below, total: cells.length };
  }
  return { record, summarize };
}
