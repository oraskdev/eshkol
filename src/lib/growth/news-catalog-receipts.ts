import { createHash } from "node:crypto";
import { LOCALES, localePath } from "../i18n/config";
import { measurementRevisions } from "../learning/measurement-revisions";
import { SITE } from "../public-site";

export const indexNowStateKey = "indexnow-sent";

// Only the four reviewed catalog paths qualify. Never infer revisions from
// arbitrary sitemap dates, article publication dates or filter parameters.
export const newsCatalogs = LOCALES.map(locale => {
  const path = localePath(locale, "/news");
  const date = measurementRevisions[path];
  const marker = date
    ? "r:" + createHash("sha256").update(SITE + path + "#" + date).digest("hex").slice(0, 12)
    : null;
  return { locale, path, date, marker };
});

// Retain the URL and revision markers for old workers. The extra r: entry
// carries the response for this exact date, independent of later empty runs.
export function catalogAck(marker: string, status: 200 | 202, time: Date) {
  return marker + ":" + status + ":" + time.toISOString();
}

export function catalogReceipts(reason: string | null) {
  const items: unknown = reason === null ? [] : JSON.parse(reason);
  if (!Array.isArray(items) || !items.every(item => typeof item === "string")) {
    throw new Error("Unreadable IndexNow record");
  }
  const receipts = new Map<string, {status: number; time: string}>();
  for (const item of items) {
    const match = /^(r:[a-f0-9]{12}):(200|202):(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)$/.exec(item);
    if (match && Number.isFinite(Date.parse(match[3]))) {
      receipts.set(match[1], {status:Number(match[2]), time:match[3]});
    }
  }
  return newsCatalogs.map(({marker, ...row}) => ({
    ...row, ack: marker && items.includes(marker) ? receipts.get(marker) ?? null : null,
  }));
}
