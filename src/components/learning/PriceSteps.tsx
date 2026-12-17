"use client";

import Link from "next/link";
import { useState } from "react";
import { priceMissions, priceSteps } from "@/lib/learning/price-steps";
import styles from "./PriceSteps.module.css";

const money = (agorot: number) => (agorot / 100).toLocaleString("he-IL", { maximumFractionDigits: 2 }) + " ₪";

export function PriceSteps({ increase }: { increase: boolean }) {
  const missions = priceMissions(increase);
  const [index, setIndex] = useState(0);
  const task = missions[index];
  const [second, setSecond] = useState(task.second);
  const [showHint, setShowHint] = useState(false);
  const { start, middle, end, reduction } = priceSteps({ ...task, second }, increase);
  const solved = end === task.goal;
  const first = increase ? "התייקרות" : "הנחה";
  const max = Math.max(middle, start);
  const next = (index + 1) % missions.length;
  const [flipped, setFlipped] = useState(false);
  const other = priceSteps({ ...task, first: second, second: task.first }, false);
  return <section className={styles.lab} id="price-steps" aria-labelledby="steps-title">
    <div className={styles.tag}>ניסוי מחירים · משימה {index + 1} מתוך {missions.length}</div>
    <h2 id="steps-title">{increase ? "איזו הנחה תחזיר את המחיר לאחור?" : "שתי הנחות בקופה"}</h2>
    <p>המחיר ההתחלתי הוא {money(start)}. אחרי {first} של {task.first}% המחיר הוא {money(middle)}. כוונו את ההנחה הבאה כדי לשלם <strong>{money(task.goal)}</strong>.</p>
    <div className={styles.plot}>
      {["מחיר התחלתי", "אחרי " + first, "בקופה"].map((label, i) => {
        const n = [start, middle, end][i];
        return <div key={label} className={styles.row}>
          <div>{label}<b>{money(n)}</b></div>
          <div className={styles.track}><div style={{width: 100 * n / max + "%"}} /></div>
        </div>;
      })}
    </div>
    <label className={styles.range}>הנחה מתוך {money(middle)}<b>{second}%</b>
      <input type="range" dir="ltr" min={0} max={60} step={5} value={second}
        aria-label="הנחה בשלב השני" aria-valuetext={second + "%"}
        onChange={e => setSecond(+e.target.value)} />
    </label>
    <div role="status" aria-atomic="true" className={styles.feedback}>
      <strong>{solved ? "בדיוק במחיר היעד!" : end > task.goal ? "המחיר גבוה מדי" : "המחיר נמוך מדי"}</strong>
      <div>ההנחה חוסכת {money(reduction)}. לתשלום {money(end)}.</div>
      <bdi dir="ltr">{middle/100} × {100-second} ÷ 100 = {end/100}</bdi>
      {solved && <p>{increase
        ? "אחוז ההנחה מחושב מהמחיר הגבוה יותר. לכן הנחה באותו שיעור מורידה את המחיר מתחת למחיר ההתחלתי."
        : "בכל שלב מכפילים בחלק שנשאר מהמחיר. החלפת סדר הכפל משאירה את התוצאה הסופית זהה."}</p>}
    </div>
    <div className={styles.buttons}>
      <button type="button" aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>{showHint ? "הסתרת רמז" : "רמז"}</button>
      {!increase && <button type="button" aria-expanded={flipped} onClick={() => setFlipped(!flipped)}>{flipped ? "הסתרת ההשוואה" : "מה יקרה בסדר הפוך?"}</button>}
      <button type="button" disabled={!solved} onClick={() => {
        setSecond(missions[next].second); setIndex(next); setShowHint(false); setFlipped(false);
      }}>{next ? "למשימה הבאה" : "תרגול חוזר"}</button>
    </div>
    {showHint && <p>{task.hint}</p>}
    {!increase && flipped && <p>קודם הנחה של {second}% ואחריה {task.first}%. המחיר באמצע הוא {money(other.middle)} ובסוף משלמים {money(other.end)}.</p>}
    <Link href={"/learn/" + (increase ? "order-of-discounts" : "percent-up-then-down") + "#price-steps"}>
      {increase ? "נסו שתי הנחות ברצף" : "נסו התייקרות ואחריה הנחה"}
    </Link>
  </section>;
}
