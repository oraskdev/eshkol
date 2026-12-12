"use client";

import { useState } from "react";
import styles from "./UnionLab.module.css";

export function UnionLab({ probability }: { probability: boolean }) {
  const [left, right, initial] = probability ? [36, 27, 12] : [18, 14, 6];
  const [both, setBoth] = useState(initial);
  const union = left + right - both;
  const labels = probability ? ["רק כחול", "כחול וכוכב", "רק כוכב", "אף אחד"] : ["רק בראשון", "בשני הימים", "רק בשני"];
  const values = [left - both, both, right - both, ...(probability ? [100 - union] : [])];
  return <section className={styles.lab} aria-labelledby="union-title" dir="rtl">
    <h2 id="union-title">{probability ? "כמה כרטיסים מתאימים?" : "מה קורה כשיותר מבקרים חוזרים?"}</h2>
    <p>{probability ? "מתוך 100 כרטיסים, 36 כחולים ועל 27 יש כוכב. שנו את מספר הכרטיסים הכחולים עם כוכב." :
      "ביום הראשון הגיעו 18 מבקרים וביום השני הגיעו 14. שנו רק את מספר האנשים שהגיעו בשני הימים."}</p>
    <label htmlFor="union-overlap">{probability ? "כרטיסים עם שתי התכונות" : "מבקרים שחזרו"} <b>{both}</b></label>
    <input id="union-overlap" dir="ltr" type="range" min={0} max={right} value={both}
      onChange={e => setBoth(e.currentTarget.valueAsNumber)} />
    <div className={styles.bar} aria-hidden="true">
      {values.map((n, i) => <span key={labels[i]} style={{ flex: n }}/>)}
    </div>
    <dl>{labels.map((label, i) => <div key={label}><dt>{label}</dt><dd>{values[i]}</dd></div>)}</dl>
    <output htmlFor="union-overlap">
      {probability ? "הסיכוי לכחול או לכוכב" : "מספר המבקרים השונים"}{" "}
      <bdi dir="ltr">{left} + {right} − {both} = {union}{probability && "%"}</bdi>
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={() => setBoth(0)}>בלי חפיפה</button>
      <button type="button" onClick={() => setBoth(right)}>חפיפה מרבית</button>
      <button type="button" onClick={() => setBoth(initial)}>איפוס</button>
    </div>
  </section>;
}
