import { findResource } from "@/lib/learning/catalog";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import type { ContentLang } from "./config";

/**
 * The content language (Arabic, Russian) of a lesson or worksheet page, from its
 * unprefixed path. Hebrew content and every other page return null.
 */
export function contentLangOfPath(path: string): ContentLang | null {
  const m = /^\/(learn|worksheets)\/([a-z0-9-]+)$/.exec(path);
  if (!m) return null;
  const item = m[1] === "learn" ? findResource(m[2]) : allWorksheets().find((w) => w.slug === m[2]);
  return item?.lang ?? null;
}
