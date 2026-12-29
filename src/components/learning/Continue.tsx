"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { stripLocale } from "@/lib/i18n/client";
import { addVisit, clearVisits, isContentPage, readVisits, type Visit } from "@/lib/learning/recent";

const store = () => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};
const KINDS: Record<string, string> = {
  learn: "שיעור", worksheets: "דף עבודה", games: "משחק", tools: "כלי", coloring: "דף צביעה", magazine: "מדריך", news: "כתבה", studio: "ערכה",
};

/** Remembers the content page being read, on this device only. */
export function RememberPage() {
  const path = usePathname();
  useEffect(() => {
    if (!isContentPage(path)) return;
    // A short wait: a page left at once is not one to come back to.
    const timer = window.setTimeout(() => addVisit(store(), { path, title: document.querySelector("main h1")?.textContent ?? "" }), 4000);
    return () => window.clearTimeout(timer);
  }, [path]);
  return null;
}

export function ContinueReading() {
  const t = useT();
  const [rows, setRows] = useState<Visit[]>([]);
  useEffect(() => setRows(readVisits(store())), []);
  if (!rows.length) return null;
  return (
    <section className="home-block continue-block" aria-labelledby="continue-title">
      <div className="section-head">
        <h2 id="continue-title">{t("ממשיכים מאיפה שעצרתם")}</h2>
        <button type="button" onClick={() => { clearVisits(store()); setRows([]); }}>{t("ניקוי הרשימה")}</button>
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.path}>
            <Link href={r.path} prefetch={false}>
              <small>{t(KINDS[stripLocale(r.path).split("/")[1]] ?? "שיעור")}</small>
              <strong dir="auto">{r.title}</strong>
            </Link>
          </li>
        ))}
      </ul>
      <small>{t("הרשימה נשמרת רק במכשיר הזה.")}</small>
    </section>
  );
}
