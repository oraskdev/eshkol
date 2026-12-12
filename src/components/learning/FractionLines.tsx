"use client";

import Link from "next/link";
import { useState } from "react";

const benchmarks = [[2, 5], [3, 6], [5, 8]];
const equivalents = [[1, 3], [3, 4], [4, 5]];

function Scale({ parts, steps, lower }: { parts: number; steps: number; lower?: boolean }) {
  const x = steps * 300 / parts;
  const ink = lower ? "#00695c" : "#193c66";
  return <g transform={`translate(20 ${lower ? 106 : 42})`}>
    <path d="M0 0H300" stroke="#64748b" strokeWidth="2" />
    <path d={`M0 0H${x}`} stroke={ink} strokeWidth="7" />
    {Array.from({ length: parts + 1 }, (_, i) => (
      <path key={i} d={`M${i * 300 / parts} -9v18`} stroke={ink} strokeWidth="2" />
    ))}
    {lower ? <rect x={x - 6} y="-6" width="12" height="12" fill={ink} /> : <circle cx={x} r="7" fill={ink} />}
    <g textAnchor="middle" fontSize="19" fontWeight="bold" fill={ink}>
      <text y={lower ? 32 : -17}>0</text>
      <text x="300" y={lower ? 32 : -17}>1</text>
      <text x={x} y={lower ? 32 : -17}>{steps}/{parts}</text>
    </g>
  </g>;
}

export function FractionLines({ compare }: { compare: boolean }) {
  const [index, setIndex] = useState(0);
  const choices = compare ? benchmarks : equivalents;
  const [n, d] = choices[index];
  const m = compare ? 1 : 2 * n;
  const k = compare ? 2 : 2 * d;
  const relation = 2 * n < d ? "קטן מחצי" : 2 * n > d ? "גדול מחצי" : "שווה לחצי";
  return <section className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{compare ? "באיזה צד של החצי נמצא השבר?" : "מה משתנה כשחוצים כל קטע?"}</h2>
    <p>בשני הצירים המרחק מאפס לאחת זהה. מתחילים משמאל וסופרים את הקטעים עד לסימון.
      {compare ? " האם העיגול משמאל לריבוע, מימינו או בדיוק מעליו?" : " כמה קטעים קטנים עוברים עד שמגיעים לאותה נקודה?"}</p>
    <fieldset>
      <legend>בחרו שבר לציר העליון</legend>
      {choices.map(([a, b], i) => <label key={i}>
        <input type="radio" name="fraction" checked={index === i} onChange={() => setIndex(i)} />
        <bdi dir="ltr">{a}/{b}</bdi>
      </label>)}
    </fieldset>
    <svg viewBox="0 0 340 150" direction="ltr" aria-hidden="true">
      <path d={`M${20 + 300 * m / k} 42v64`} stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
      <Scale parts={d} steps={n} />
      <Scale parts={k} steps={m} lower />
    </svg>
    <p role="status">למעלה העיגול בסוף {n} מתוך {d} קטעים שווים. למטה הריבוע בסוף {m} מתוך {k} קטעים שווים.</p>
    <details key={index}>
      <summary>{compare ? "בדיקת ההשוואה" : "בדיקת השברים השקולים"}</summary>
      <p>{compare
        ? <>מכפילים את המונה בשתיים ומקבלים {2*n}. התוצאה {2*n === d ? "שווה למכנה" : 2*n < d ? "קטנה מהמכנה" : "גדולה מהמכנה"} {d}, ולכן השבר <bdi dir="ltr">{n}/{d}</bdi> {relation}.</>
        : <>כל קטע עליון מכסה שני קטעים תחתונים. מספר הקטעים עד לסימון גדל פי שניים, וגם מספר הקטעים בשלם גדל פי שניים. המרחק נשמר ולכן <bdi dir="ltr">{n}/{d} = {m}/{k}</bdi>.</>}</p>
    </details>
    <p>{compare
      ? <Link href="/learn/equivalent-fractions-number-line">איך כותבים את אותו שבר בשתי דרכים?</Link>
      : <Link href="/learn/fraction-benchmark">איך משווים שבר לחצי?</Link>}</p>
    <a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30">יעדי הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
