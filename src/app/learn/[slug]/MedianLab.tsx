"use client";

import Link from "next/link";
import { useState } from "react";
import { compareReadings, original, readings } from "@/lib/learning/median-lab";
import styles from "./median.module.css";

export function MedianLab() {
  const [minutes, setMinutes] = useState<typeof readings[number]>(42);
  const rows = compareReadings(minutes);
  return <section className={styles.lab} id="median-lab" aria-labelledby="median-title">
    <h2 id="median-title">דיווח אחד, שתי אפשרויות</h2>
    <p>הזמנים המקוריים בדקות הם <bdi dir="ltr">{original.join(", ")}</bdi>. איזו בחירה תיתן אותו ממוצע בשני המקרים?</p>
    <div className={styles.choices} role="group" aria-label="משך הנסיעה המדווח בדקות">
      {readings.map(n => <button type="button" key={n} aria-pressed={minutes === n}
        onClick={() => setMinutes(n)}>{n} דקות</button>)}
    </div>
    <p>המסגרת מסמנת את מרכז הרשימה, בסדר עולה משמאל לימין.</p>
    <div className={styles.grid}>
      {rows.map(({ label, values, left, right, sum, mean, median }) =>
        <div className={styles.panel} key={label}>
          <h3>{label}</h3>
          <ol dir="ltr" role="list" aria-label={label}>
            {values.map((v, i) => <li key={i}>{i === left || i === right ? <mark>{v}</mark> : v}</li>)}
          </ol>
          <p>ממוצע <bdi dir="ltr">{sum} ÷ {values.length} = {mean}</bdi></p>
          <p>חציון {left === right ? <>במקום השלישי · {median}</> :
            <bdi dir="ltr">({values[left]} + {values[right]}) ÷ 2 = {median}</bdi>}</p>
        </div>)}
    </div>
    <p role="status" aria-atomic="true">בדיווח על {minutes} דקות, {rows[0].mean === rows[1].mean
      ? <>שני הממוצעים שווים ל־{rows[0].mean}. נסו זמן קצר יותר.</>
      : <>הממוצע בתיקון הוא {rows[0].mean} ובהוספה {rows[1].mean}. נסו זמן ארוך יותר.</>}
      {" "}החציון בתיקון הוא {rows[0].median} דקות ובהוספה {rows[1].median} דקות. כל שלושת הזמנים לבחירה גדולים מ־12, ולכן מקומם בסוף הרשימה.</p>
    <Link href="/learn/mean-vs-median-skew">איזה מדד מתאר טוב יותר נסיעה טיפוסית?</Link>
    <Link href="/worksheets/median-outlier#stage-4">שאלת העמקה – שחזור זמן המתנה חסר לפי הממוצע</Link>
  </section>;
}
