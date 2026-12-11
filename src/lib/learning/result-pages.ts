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

export function resultMetadata(base: Metadata, path: string, filters: Record<string, string>) {
  const page = pageNumber(filters.page);
  const filtered = Object.entries(filters).some(([key, value]) => key !== "page" && value);
  if (filtered) return { ...base, robots: { index: false, follow: true } };
  if (page === 1) return base;
  const url = SITE + path + "?page=" + page;
  return { ...base, alternates: { canonical: url }, openGraph: { ...base.openGraph, url } };
}
