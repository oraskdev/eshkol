import Link from "next/link";
import { findResource } from "@/lib/learning/catalog";
import styles from "./StatisticsPath.module.css";

const steps = [
  "simple-random-sample-lottery",
  "sample-count-projection",
  "repeated-sample-range",
  "mean-from-frequency-table",
  "median-from-frequency-table",
  "mean-absolute-distance",
  "compare-means-by-spread",
];

export function StatisticsPath({ current }: { current?: string }) {
  if (current && !steps.includes(current)) return null;
  const lessons = steps.flatMap(slug => {
    const r = findResource(slug);
    return r?.band === "ז׳–ט׳" && (r.lang ?? "he") === "he" ? [r] : [];
  });
  if (lessons.length !== steps.length) return null;
  const index = current ? steps.indexOf(current) : -1;
  const next = lessons[index+1];

  return <nav className={styles.path} id="statistics-path" aria-labelledby="path-label">
    <strong id="path-label">סטטיסטיקה לכיתות ז׳–ט׳ · {current ? `שיעור ${index+1} מתוך ${lessons.length}` : "מסלול של שבעה שיעורים"}</strong>
    {!current && <p>איך בוחרים מדגם, מוצאים את המרכז ומשווים בין קבוצות? אפשר להתחיל בהגרלה או לבחור שיעור מהרשימה.</p>}
    {next && <Link prefetch={false} href={"/learn/"+next.slug}>{current ? "לשיעור הבא" : "מתחילים כאן"} · {next.title}</Link>}
    <details>
      <summary>כל השיעורים במסלול</summary>
      <ol>{lessons.map(r=><li key={r.slug}>{r.slug===current
        ? <span aria-current="page">{r.title} · כאן אתם נמצאים</span>
        : <Link prefetch={false} href={"/learn/"+r.slug}>{r.title}</Link>}</li>)}</ol>
    </details>
  </nav>;
}
