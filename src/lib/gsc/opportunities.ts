// Deterministic, data-driven SEO opportunities from Search Console rows. No AI involved:
// every recommendation comes from a fixed rule and the measured clicks/impressions/position.

/** Typical organic CTR by position (1-based). Rough industry curve, good enough to rank work. */
export const CTR_CURVE = [0.28, 0.15, 0.11, 0.08, 0.07, 0.05, 0.045, 0.04, 0.035, 0.03] as const;

export function expectedCtr(position: number): number {
  if (!Number.isFinite(position) || position <= 1) return CTR_CURVE[0];
  if (position <= 10) {
    const lo = Math.floor(position), hi = Math.min(10, lo + 1), f = position - lo;
    return CTR_CURVE[lo - 1] + (CTR_CURVE[hi - 1] - CTR_CURVE[lo - 1]) * f;
  }
  if (position <= 20) return 0.03 - ((position - 10) / 10) * 0.02; // page two: 3% → 1%
  return 0.005;
}

export type Row = { query?: string; page?: string; clicks: number; impressions: number; position: number };
export type OpportunityKind = "striking" | "low-ctr" | "decay" | "cannibal";
export type Opportunity = {
  kind: OpportunityKind;
  page: string;
  query?: string;
  /** The measurement that triggered the rule, in Hebrew. */
  metric: string;
  /** Concrete next step, in Hebrew. */
  action: string;
  /** Estimated additional clicks per 28 days if the action works. Used for sorting only. */
  gain: number;
  pages?: string[];
};

export const KIND_LABEL: Record<OpportunityKind, string> = {
  striking: "קרוב לעמוד הראשון",
  "low-ctr": "CTR נמוך למיקום",
  decay: "עמוד בירידה",
  cannibal: "עמודים מתחרים",
};

const n = (v: number) => Math.round(v).toLocaleString("he-IL");
const pct = (v: number) => (100 * v).toFixed(1) + "%";
const ctrOf = (r: Row) => (r.impressions > 0 ? r.clicks / r.impressions : 0);

/** Thresholds grow with the site: a big site needs more impressions before a row is "meaningful". */
export function thresholds(totalImpressions: number, totalPreviousClicks: number) {
  return {
    minImpressions: Math.max(20, Math.ceil(0.005 * Math.max(0, totalImpressions))),
    minDecayClicks: Math.max(10, Math.ceil(0.005 * Math.max(0, totalPreviousClicks))),
  };
}

export function rankedRow(r: Row) {
  return Number.isFinite(r.position) && r.position >= 1;
}

export function findOpportunities(input: {
  /** Rows with both page and query for the current window. */
  queryPage: Row[];
  /** Page rows for the current and previous windows. */
  pages: Row[];
  previousPages: Row[];
  totalImpressions: number;
  limit?: number;
}): Opportunity[] {
  const prevClicks = input.previousPages.reduce((s, r) => s + r.clicks, 0);
  const { minImpressions, minDecayClicks } = thresholds(input.totalImpressions, prevClicks);
  const out: Opportunity[] = [];
  // A missing provider position cannot support a rank-based CTR estimate.
  const ranked = input.queryPage.filter(rankedRow);

  // 1+2. Striking distance and low CTR for the position — one row per (page, query), whichever gains more.
  for (const r of ranked) {
    if (!r.page || !r.query || r.impressions < minImpressions) continue;
    const ctr = ctrOf(r);
    const candidates: Opportunity[] = [];
    if (r.position >= 4 && r.position <= 20) {
      const gain = r.impressions * Math.max(0, expectedCtr(3) - ctr);
      if (gain > 0)
        candidates.push({
          kind: "striking",
          page: r.page,
          query: r.query,
          gain,
          metric: `מיקום ${r.position.toFixed(1)} · ${n(r.impressions)} חשיפות · ${n(r.clicks)} קליקים`,
          action: `לחזק את העמוד עבור „${r.query}”: לבדוק אם הפתיחה עונה על השאלה, להוסיף דוגמה שימושית ולקשר מעמוד קשור.`,
        });
    }
    const expected = expectedCtr(r.position);
    if (r.position <= 10 && ctr < expected * 0.5) {
      candidates.push({
        kind: "low-ctr",
        page: r.page,
        query: r.query,
        gain: r.impressions * (expected - ctr),
        metric: `CTR ${pct(ctr)} לעומת כ־${pct(expected)} צפוי במיקום ${r.position.toFixed(1)} · ${n(r.impressions)} חשיפות`,
        action: `לשכתב את ה־title ואת תיאור ה־meta כך שיענו במפורש על „${r.query}” ויבלטו בתוצאות החיפוש.`,
      });
    }
    if (candidates.length) out.push(candidates.reduce((a, b) => (b.gain > a.gain ? b : a)));
  }

  // 3. Decaying pages: clicks down ≥30% against the previous window with meaningful volume.
  const current = new Map(input.pages.filter((r) => r.page).map((r) => [r.page!, r]));
  for (const prev of input.previousPages) {
    if (!prev.page || prev.clicks < minDecayClicks) continue;
    // Search Analytics can omit rows. Only compare two observed page counts.
    const now = current.get(prev.page)?.clicks;
    if (now === undefined || !Number.isFinite(now) || now < 0) continue;
    const drop = (prev.clicks - now) / prev.clicks;
    if (drop < 0.3) continue;
    out.push({
      kind: "decay",
      page: prev.page,
      gain: prev.clicks - now,
      metric: `קליקים ${n(prev.clicks)} ← ${n(now)} (ירידה של ${Math.round(100 * drop)}%)`,
      action: "לרענן את התוכן: לעדכן מידע ותאריכים, להשלים תשובות חסרות ולבדוק אילו ביטויים איבדו קליקים.",
    });
  }

  // 4. Cannibalization: one query where two or more of the site's pages each collect impressions.
  const byQuery = new Map<string, Row[]>();
  for (const r of ranked) {
    if (!r.page || !r.query) continue;
    byQuery.set(r.query, [...(byQuery.get(r.query) ?? []), r]);
  }
  for (const [query, rows] of byQuery) {
    const total = rows.reduce((s, r) => s + r.impressions, 0);
    if (total < minImpressions) continue;
    const share = Math.max(5, 0.1 * total);
    const competing = rows.filter((r) => r.impressions >= share);
    if (competing.length < 2) continue;
    competing.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions || a.position - b.position);
    const target = competing[0];
    const clicks = rows.reduce((s, r) => s + r.clicks, 0);
    const best = Math.min(...competing.map((r) => r.position));
    out.push({
      kind: "cannibal",
      page: target.page!,
      query,
      pages: competing.map((r) => r.page!),
      gain: Math.max(0, total * expectedCtr(best) - clicks),
      metric: `${competing.length} עמודים חולקים ${n(total)} חשיפות · מיקום הטוב ביותר ${best.toFixed(1)}`,
      action: `להשוות את ${target.page} לשאר העמודים שמופיעים עבור „${query}”. אם כל עמוד עונה על צורך אחר, לחדד את ההבדל בכותרות.`,
    });
  }

  return out
    .map((o) => ({ ...o, gain: Math.round(o.gain * 10) / 10 }))
    .sort((a, b) => b.gain - a.gain || a.page.localeCompare(b.page))
    .slice(0, input.limit ?? 50);
}
