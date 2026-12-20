import { isCatalogSearch, type Filters } from "../seo/catalog-filters";
import type { Metadata } from "next";
import { SITE } from "@/lib/public-site";

export const pageSize = 48;

export function pageNumber(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

export function resultPage<T>(rows: T[], requested: unknown) {
  const current = pageNumber(requested);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const start = (current - 1) * pageSize;
  return { current, pages, items: rows.slice(start, start + pageSize) };
}

export function resultMetadata(base: Metadata, path: string, filters: Filters): Metadata {
  if (isCatalogSearch(path, filters)) return { ...base, robots: { index: false, follow: true } };
  // Only directories that render a pager can have a page-specific canonical.
  if (["/calendars", "/tools", "/calculators", "/games", "/news", "/magazine"].includes(path)
    || path.startsWith("/magazine/category/")) return base;
  const page = pageNumber(filters.page);
  if (page === 1) return base;
  const url = SITE + path + "?page=" + page;
  const original = base.title && typeof base.title === "object" && "absolute" in base.title
    ? base.title.absolute : null;
  const title = original ? original.replace(/( \| KitaAlef)?$/, " – עמוד " + page + "$1") : null;
  return {
    ...base,
    ...(title ? { title: { absolute: title }, twitter: { ...base.twitter, title } } : {}),
    alternates: { canonical: url },
    openGraph: { ...base.openGraph, url, ...(title ? { title } : {}) },
  };
}
