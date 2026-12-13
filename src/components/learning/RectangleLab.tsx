"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./PercentLab.module.css";

export function RectangleLab({ frame }: { frame: boolean }) {
  const [large, setLarge] = useState(false);
  const [size, setSize] = useState(2);
  // A frame has a fixed outer edge. A fence has a fixed sum of two adjacent sides.
  const width = frame ? (large ? 14 : 12) : (large ? 14 : 12) - size;
  const height = frame ? 10 : size;
  const insideWidth = width - 2 * size;
  const insideHeight = height - 2 * size;
  const hole = frame ? insideWidth * insideHeight : 0;
  const area = width * height - hole;
  const max = frame ? 4 : (large ? 7 : 6);
  const perimeter = large ? 28 : 24;
  const measure = frame ? "רוחב השוליים" : "הצלע הקצרה";
  const description = frame
    ? `המסגרת בגודל ${width} על ${height} ס״מ. מידות הפתח הן ${insideWidth} על ${insideHeight} ס״מ.`
    : `הצלעות הן ${width} ו־${height} ס״מ. היקף המלבן הוא ${perimeter} ס״מ.`;

  return <section lang="he" dir="rtl" id="rectangle-lab" className={styles.lab} aria-labelledby="rectangle-title">
    <h2 id="rectangle-title">{frame ? "גוזרים פתח לתמונה" : "משנים צורה בלי להאריך את החוט"}</h2>
    <p>{frame ? "הרחיבו את השוליים בסנטימטר. בכמה יקטן רוחב הפתח? בדקו משני הצדדים."
      : "איזה מלבן יכיל הכי הרבה משבצות? האריכו צלע אחת וראו איך השנייה מתקצרת."}</p>
    <div className={styles.actions}>
      <button type="button" aria-pressed={large} onClick={() => {
        setLarge(!large);
        if (!frame && large) setSize(Math.min(size, 6));
      }}>{frame ? "קרטון רחב יותר (14 ס״מ)" : "חוט ארוך יותר (28 ס״מ)"}</button>
      <button type="button" onClick={() => { setSize(2); setLarge(false); }}>איפוס</button>
    </div>
    <svg viewBox="0 0 300 220" role="img" aria-label={description + " השטח הצבוע הוא " + area + " סמ״ר."}
      style={{ display: "block", width: "100%", maxWidth: "24rem", marginInline: "auto" }}>
      <g transform={`translate(${150 - 10 * width} ${110 - 10 * height})`}>
        {Array.from({ length: width * height }, (_, i) => {
          const x = i % width, y = Math.floor(i / width);
          const cut = frame && x >= size && x < width - size && y >= size && y < height - size;
          return <rect key={i} x={20*x} y={20*y} width="20" height="20"
            fill={cut ? "white" : "#00625c"} stroke={cut ? "#859bbb" : "white"} />;
        })}
        <rect width={20*width} height={20*height} fill="none" stroke="#143456" strokeWidth="2" />
        {frame && <rect x={20*size} y={20*size} width={20*insideWidth} height={20*insideHeight}
          fill="none" stroke="#143456" strokeWidth="2" strokeDasharray="5 3" />}
      </g>
    </svg>
    <p>כל משבצת צבועה מייצגת סמ״ר אחד.{frame && " הקו המקווקו מסמן את החיתוך."}</p>
    <label htmlFor="rectangle-size">{measure} בס״מ · {size}</label>
    <input id="rectangle-size" type="range" min="1" max={max} value={size}
      aria-valuetext={size + " ס״מ"} onChange={e => setSize(Number(e.target.value))} />
    <output htmlFor="rectangle-size" aria-live="polite" aria-atomic="true">
      <span>{description}</span>
      <strong>{frame ? "שטח הקרטון שנשאר" : "שטח המלבן"} <bdi dir="ltr">{frame
        ? `${width * height} − ${hole} = ${area}`
        : `${width} × ${height} = ${area}`}</bdi> סמ״ר</strong>
      {frame ? <span>מחסרים {2*size} ס״מ מכל מידה כי בכל כיוון יש שני שוליים.</span>
        : <span>{height === width ? "קיבלתם ריבוע. נסו לקצר צלע אחת ולבדוק מה יקרה לשטח."
          : "חצי מהיקף החוט הוא " + perimeter / 2 + " ס״מ. זה הסכום של שתי צלעות סמוכות."}</span>}
    </output>
    <Link prefetch={false} href={frame ? "/learn/rectangle-fixed-perimeter" : "/learn/picture-frame-area-subtract"}>
      {frame ? "להתנסות עם חוט באורך קבוע" : "לחישוב שטח המסגרת אחרי חיתוך"}</Link>
  </section>;
}
