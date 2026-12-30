import { createHash } from "node:crypto";
import { activities } from "../editorial/news-activities";
import { editionRevision } from "../editorial/news-editions";
import { LOCALES, localePath } from "../i18n/config";
import { GRADE_PAGES, GRADE_SUBJECTS, gradePath } from "../learning/grade-pages";
import { measurementRevisions } from "../learning/measurement-revisions";
import { SITE } from "../public-site";

export const indexNowStateKey = "indexnow-sent";

// A catalog can gain another activity on the same day. Bind the receipt to
// the reviewed links in this language, independently of the build commit.
function revisionMarker(path: string, date: string, links: string[][]) {
  return "r:" + createHash("sha256").update(JSON.stringify([SITE + path, date, links])).digest("hex").slice(0, 12);
}

export const activityEditions = LOCALES.flatMap(locale => activities.flatMap(({slug, anchor, title}) => {
  const date = editionRevision(slug, null);
  if (!date || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return [];
  const path = localePath(locale, "/news/" + slug);
  const marker = revisionMarker(path, date, [[anchor, title[locale]]]);
  return [{ locale, path, date, marker, anchor, title: title[locale] }];
}));

export const newsCatalogs = LOCALES.map(locale => {
  const path = localePath(locale, "/news");
  const date = measurementRevisions[path];
  const links = activities.map(({slug, anchor, title}) => [slug, anchor, title[locale]]);
  return { locale, path, date, marker: date ? revisionMarker(path, date, links) : null };
});

// Rollout-day first publications already sent by URL. Exclude only these
// exact revisions so later changes to existing grade hubs cannot be dropped.
const rollout = "2026-12-30";
const firstPublishedAtRollout = new Set([
  "1/measurement", "3/geometry", "9/holidays", "4/statistics", "5/statistics", "6/statistics",
].map(suffix => "/worksheets/grades/" + suffix));
export const gradeCollections = GRADE_PAGES.flatMap(grade => {
  const base = gradePath(grade);
  const pages = [{ path: base, label: `דפי עבודה ${grade.name}` },
    ...GRADE_SUBJECTS.filter(s => !("grades" in s) || s.grades.some(g => g === grade.slug))
      .map(s => ({ path: base + "/" + s.slug, label: `דפי עבודה ${s.phrase(grade.band)} ${grade.name}` }))];
  return pages.flatMap(({ path, label }) => {
    const date = measurementRevisions[path];
    if (!date || date < rollout || (date === rollout && firstPublishedAtRollout.has(path))) return [];
    return [{ path, label, date, marker: revisionMarker(path, date, []) }];
  });
});

// Retain the URL and revision markers for old workers. The extra r: entry
// carries the response for this exact revision, independent of later empty runs.
export function catalogAck(marker: string, status: 200 | 202, time: Date) {
  return marker + ":" + status + ":" + time.toISOString();
}

export function newsReceipts(reason: string | null) {
  const items: unknown = reason === null ? [] : JSON.parse(reason);
  if (!Array.isArray(items) || !items.every(item => typeof item === "string")) {
    throw new Error("Unreadable IndexNow record");
  }
  const receipts = new Map<string, {status: number; time: string}>();
  for (const item of items) {
    const match = /^(r:[a-f0-9]{12}):(200|202):(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)$/.exec(item);
    if (match && Number.isFinite(Date.parse(match[3]))) {
      const [, marker, code, time] = match;
      // Reject calendar overflow and pick the latest response even after a ledger merge.
      if (new Date(time).toISOString() !== time) continue;
      const previous = receipts.get(marker);
      if (!previous || previous.time < time || (previous.time === time && code === "200")) {
        receipts.set(marker, { status: Number(code), time });
      }
    }
  }
  const sent = new Set(items);
  const ack = (marker: string | null) => marker && sent.has(marker) ? receipts.get(marker) ?? null : null;
  return {
    grades: gradeCollections.map(({marker, ...row}) => {
      const result = ack(marker);
      return { ...row, ack: result && Date.parse(result.time) >= Date.parse(row.date) ? result : null };
    }),
    catalogs: newsCatalogs.map(({marker, ...row}) => ({ ...row, ack: ack(marker) })),
    activities: activityEditions.map(({marker, ...row}) => ({ ...row, ack: ack(marker) })),
  };
}

export function catalogReceipts(reason: string | null) {
  return newsReceipts(reason).catalogs;
}
