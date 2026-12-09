import "server-only";
import { prisma } from "@/lib/db";
import {
  SECTIONS,
  STATE_KEYS,
  canonicalConflict,
  canonicalHint,
  classifyState,
  type Section,
  type SectionCounts,
  type StateKey,
} from "./autopilot";

// Read-only data for the admin "כיסוי אינדקס ואוטופילוט" section. Degrades to { status: "empty" }
// when the tables are missing or nothing was inspected yet.

export type CoverageSnapshotView = {
  date: string;
  totalUrls: number;
  inspected: number;
  indexed: number;
  byState: Partial<Record<StateKey, number>>;
  bySection: Record<Section, SectionCounts>;
};
export type ProblemRow = { url: string; path: string; section: string; state: StateKey; coverage: string | null; inspectedAt: Date | null; lastCrawlAt: Date | null; lastIndexnowAt: Date | null };
export type ConflictRow = { url: string; path: string; googleCanonical: string; userCanonical: string; hint: string };
export type LogRow = { id: string; at: Date; action: string; url: string | null; detail: string; ok: boolean };

export type CoverageReport =
  | { status: "empty"; log: LogRow[] }
  | {
      status: "ok";
      latest: CoverageSnapshotView;
      trend: CoverageSnapshotView[];
      problems: ProblemRow[];
      problemTotal: number;
      problemCounts: Partial<Record<StateKey, number>>;
      conflicts: ConflictRow[];
      log: LogRow[];
    };

const asView = (s: { date: string; totalUrls: number; inspected: number; indexed: number; byState: unknown; bySection: unknown }): CoverageSnapshotView => {
  const bySection = Object.fromEntries(SECTIONS.map((k) => [k, { total: 0, inspected: 0, indexed: 0 }])) as Record<Section, SectionCounts>;
  const raw = (s.bySection && typeof s.bySection === "object" ? s.bySection : {}) as Record<string, Partial<SectionCounts>>;
  for (const k of SECTIONS) for (const f of ["total", "inspected", "indexed"] as const) bySection[k][f] = Number(raw[k]?.[f]) || 0;
  const byState: Partial<Record<StateKey, number>> = {};
  const rawState = (s.byState && typeof s.byState === "object" ? s.byState : {}) as Record<string, unknown>;
  for (const k of STATE_KEYS) if (Number(rawState[k]) > 0) byState[k] = Number(rawState[k]);
  return { date: s.date, totalUrls: s.totalUrls, inspected: s.inspected, indexed: s.indexed, byState, bySection };
};

export async function coverageReport(filter?: string): Promise<CoverageReport> {
  try {
    const log = await prisma.seoAutopilotLog.findMany({ orderBy: { at: "desc" }, take: 50 });
    const snaps = await prisma.seoCoverageSnapshot.findMany({ orderBy: { date: "desc" }, take: 30 });
    if (!snaps.length) return { status: "empty", log };
    const trend = snaps.map(asView).reverse();
    const rows = await prisma.seoUrlStatus.findMany({
      where: { inSitemap: true, inspectedAt: { not: null }, NOT: { verdict: "PASS" } },
      select: { url: true, path: true, section: true, verdict: true, coverageState: true, inspectedAt: true, lastCrawlAt: true, lastIndexnowAt: true },
      orderBy: { path: "asc" },
    });
    const classified = rows.map((r) => ({ ...r, state: classifyState(r.verdict, r.coverageState), coverage: r.coverageState }));
    const problemCounts: Partial<Record<StateKey, number>> = {};
    for (const r of classified) if (r.state !== "indexed") problemCounts[r.state] = (problemCounts[r.state] ?? 0) + 1;
    const wanted = classified.filter((r) => r.state !== "indexed" && (!filter || r.state === filter));
    const withCanonical = await prisma.seoUrlStatus.findMany({
      where: { inSitemap: true, googleCanonical: { not: null }, userCanonical: { not: null } },
      select: { url: true, path: true, googleCanonical: true, userCanonical: true },
      orderBy: { path: "asc" },
    });
    const conflicts = withCanonical
      .filter(canonicalConflict)
      .slice(0, 100)
      .map((r) => ({ url: r.url, path: r.path, googleCanonical: r.googleCanonical!, userCanonical: r.userCanonical!, hint: canonicalHint({ url: r.url, googleCanonical: r.googleCanonical!, userCanonical: r.userCanonical! }) }));
    return {
      status: "ok",
      latest: trend[trend.length - 1],
      trend,
      problems: wanted.slice(0, 200).map(({ verdict: _v, coverageState: _c, ...r }) => r),
      problemTotal: wanted.length,
      problemCounts,
      conflicts,
      log,
    };
  } catch {
    return { status: "empty", log: [] };
  }
}
