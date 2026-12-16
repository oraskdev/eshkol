"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./fraction-check.module.css";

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

function TryLine({ compare, n, d }: { compare: boolean; n: number; d: number }) {
  const [selected, setSelected] = useState<number>();
  const target = compare ? Math.sign(2 * n - d) : 2 * (d - n);
  const choices = compare ? [-1, 0, 1] : [d - n === 2 * n ? d : d - n, target, 2 * n].sort((a, b) => a - b);
  const feedback = () => {
    if (selected === undefined) return "בחרו תשובה. אפשר לנסות שוב.";
    if (compare) {
      if (selected === target) return target === 0
        ? "נכון! העיגול נמצא בדיוק מעל הריבוע, ושניהם באמצע הדרך."
        : `נכון! העיגול נמצא ${target < 0 ? "משמאל" : "מימין"} לקו המקווקו של החצי.`;
      if (target === 0) return "עקבו אחרי הקו המקווקו. הוא עובר בשני הסימונים. מה זה אומר על המרחק מאפס?";
      if (selected === 0) return "העיגול והריבוע אינם זה מעל זה. בדקו איזה מהם קרוב יותר לאפס.";
      return "נסו שוב. מתחילים באפס משמאל. האם מגיעים לעיגול לפני שעוברים את הקו המקווקו או אחריו?";
    }
    if (selected === target) return `נכון! מהריבוע עד אחת יש פי שניים קטעים קצרים מאשר קטעים ארוכים. למטה נותרו ${target} קטעים קצרים.`;
    if (selected === d && d - n === 2 * n) return "זה מספר הקטעים בכל הציר העליון. סמנו באצבע את הריבוע וספרו רק את הקטעים שמימינו בציר התחתון.";
    return selected === 2 * n
      ? "ספרתם מאפס עד הריבוע. נסו להתחיל בריבוע ולהמשיך ימינה עד אחת."
      : "זה מספר הקטעים שנותרו בציר העליון. לכמה קטעים קצרים מתחלק כל אחד מהם?";
  };
  return <div className={styles.check} role="group" aria-labelledby="line-question">
    <strong id="line-question">{compare ? "איפה העיגול ביחס לחצי?" : "כמה קטעים נשארו מהריבוע עד אחת בציר התחתון?"}</strong>
    <div className={styles.choices}>
      {choices.map(value => <button key={value} type="button" aria-pressed={selected === value}
        onClick={() => setSelected(value)}>{compare ? ["לפני החצי", "בדיוק בחצי", "אחרי החצי"][value+1] : value}</button>)}
    </div>
    <p role="status" aria-atomic="true">{feedback()}</p>
  </div>;
}

export function FractionLines({ compare }: { compare: boolean }) {
  const [index, setIndex] = useState(0);
  const choices = compare ? benchmarks : equivalents;
  const [n, d] = choices[index];
  const m = compare ? 1 : 2 * n;
  const k = compare ? 2 : 2 * d;
  const relation = 2 * n < d ? "קטן מחצי" : 2 * n > d ? "גדול מחצי" : "שווה לחצי";
  return <section id="fraction-lines" className="resource-preview measure-lab" lang="he" dir="rtl">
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
    <TryLine key={`choice-${index}`} compare={compare} n={n} d={d} />
    <details key={index}>
      <summary>{compare ? "בדיקת ההשוואה" : "בדיקת השברים השקולים"}</summary>
      <p>{compare
        ? <>מכפילים את המונה בשתיים ומקבלים {2*n}. התוצאה {2*n === d ? "שווה למכנה" : 2*n < d ? "קטנה מהמכנה" : "גדולה מהמכנה"} {d}, ולכן השבר <bdi dir="ltr">{n}/{d}</bdi> {relation}.</>
        : <>כל קטע עליון מכסה שני קטעים תחתונים. מספר הקטעים עד לסימון גדל פי שניים, וגם מספר הקטעים בשלם גדל פי שניים. המרחק נשמר ולכן <bdi dir="ltr">{n}/{d} = {m}/{k}</bdi>.</>}</p>
    </details>
    <p>{compare
      ? <Link href="/learn/equivalent-fractions-number-line#fraction-lines">איך כותבים את אותו שבר בשתי דרכים?</Link>
      : <Link href="/learn/fraction-benchmark#fraction-lines">איך משווים שבר לחצי?</Link>}</p>
    <a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30">יעדי הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
