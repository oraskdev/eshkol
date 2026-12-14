"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./jump-line.module.css";

// Each example shows ten equal intervals. The origin and scale stay fixed as the frog moves.
const units = [
  { start: 8, step: 1, count: 5, origin: 5 },
  { start: 17, step: -1, count: 4, origin: 10 },
  { start: 0, step: 1, count: 7, origin: 0 },
  { start: 14, step: 1, count: 6, origin: 10 },
];
const fives = [
  { start: 0, step: 5, count: 6, origin: 0 },
  { start: 45, step: -5, count: 3, origin: 0 },
  { start: 3, step: 5, count: 4, origin: 3 },
  { start: 30, step: 5, count: 4, origin: 0 },
];

export function JumpLine({ byFive }: { byFive: boolean }) {
  const examples = byFive ? fives : units;
  const [index, setIndex] = useState(0);
  const [moves, setMoves] = useState(0);
  const { start, step, count, origin } = examples[index];
  const size = Math.abs(step);
  const current = start + step * moves;
  const done = moves === count;
  const x = (value: number) => 18 + (value - origin) / size * 30;
  return (
    <section id="jump-line" className={styles.lab} dir="rtl" lang="he" aria-labelledby="jump-title">
      <h2 id="jump-title">לְאָן תִּקְפֹּץ הַצְּפַרְדֵּעַ?</h2>
      <p>נסו לנחש לפני שקופצים. סופרים את הרווחים שעוברים, בלי לספור את נקודת ההתחלה.</p>
      <div aria-live="polite" aria-atomic="true">
        <strong>מסלול {index + 1} מתוך {examples.length} · מתחילים ב־{start}</strong>
        <p>{count} קפיצות {step > 0 ? "ימינה" : "שמאלה"}. כל קפיצה {step > 0 ? "מוסיפה" : "מורידה"} {size}.</p>
        <svg viewBox="0 0 336 108" className={styles.line} aria-hidden="true" direction="ltr">
          <path d="M8 68H328l-6 -5m6 5l-6 5" fill="none" stroke="#1a4061" strokeWidth="2" />
          {Array.from({length:11}, (_, i) => {
            const value = origin + i * size;
            return <g key={i} transform={`translate(${x(value)} 68)`}>
              <path d="M0 -5V6" stroke="#1a4061" strokeWidth="2" />
              {current === value && <circle cy="22" r="14" fill="#ffdb61" />}
              <text y="27" fontSize="16" fontWeight="bold" fill="#152f4b" textAnchor="middle">{value}</text>
            </g>;
          })}
          <circle cx={x(start)} cy="68" r="4" fill="#7a379a" />
          {Array.from({length:moves}, (_, i) => {
            const travel = Math.sign(step) * 30;
            return <path key={i} d={`M${x(start+i*step)} 64q${travel/2} -39 ${travel} 0`} stroke="#07654f" strokeWidth="2.5" fill="none" />;
          })}
          <g transform={`translate(${x(current)} 31)`} stroke="#124535" strokeWidth="1.6" fill="#87df85">
            <ellipse rx="14" ry="11" />
            {[-7,7].map(cx => <g key={cx}><circle cx={cx} cy="-9" r="6" fill="white" /><circle cx={cx} cy="-9" r="2" fill="#124535" /></g>)}
            <path d="M-6 2Q0 9 6 2" fill="none" strokeLinecap="round" />
            <path d="M-3 15L0 20L3 15Z" fill="#124535" />
          </g>
        </svg>
        <p>קפיצות שביצענו: {moves} מתוך {count}. עכשיו על <strong>{current}</strong>.</p>
        {done && <p>הגענו! <bdi dir="ltr">{start} {step > 0 ? "+" : "−"} {size * moves} = {current}</bdi></p>}
      </div>
      <div className={styles.buttons}>
        <button type="button" onClick={() => {
          if (done) {
            setIndex((index + 1) % examples.length);
            setMoves(0);
          } else setMoves(moves + 1);
        }}>{done ? (index === examples.length - 1 ? "למסלול הראשון" : "למסלול הבא") : "קפיצה אחת"}</button>
        <button type="button" onClick={() => setMoves(moves - 1)} disabled={!moves}>ביטול קפיצה</button>
        <button type="button" onClick={() => setMoves(0)} disabled={!moves}>איפוס</button>
      </div>
      <p><a href="#measurement-practice">לתרגול עצמאי עם רמזים</a> · {byFive
        ? <Link href="/learn/number-line-hops-to-twenty#jump-line">קפיצות של אחת</Link>
        : <Link href="/learn/skip-count-by-fives-ones-digit#jump-line">קפיצות של חמש</Link>}</p>
    </section>
  );
}
