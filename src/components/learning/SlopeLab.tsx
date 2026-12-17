"use client";

import Link from "next/link";
import { useState } from "react";
import { slopeModel } from "@/lib/learning/slope-lab";
import styles from "./SlopeLab.module.css";

const grid = Array.from({ length: 11 }, (_, i) => (i - 5) * 24);
const targets = [
  ["בנו שיפוע של חצי בעזרת ארבעה צעדים ימינה.", "התקדמו ארבע משבצות ימינה. כמה משבצות צריך לעלות?"],
  ["בנו ישר שיורד בשלוש משבצות על כל שתיים ימינה.", "ירידה מקבלת סימן שלילי. התחילו בשני צעדים ימינה."],
  ["בנו ישר אנכי שאפשר לסובב לישר אופקי.", "השאירו את השינוי האופקי על אפס ושנו את הגובה."],
];

export function SlopeLab({ perpendicular }: { perpendicular: boolean }) {
  const [x, setX] = useState(3);
  const [y, setY] = useState(3);
  const [task, setTask] = useState(0);
  const model = slopeModel(x, y);
  const success = !!model && [x === 4 && y === 2, model.slope === "-3/2", x === 0][task];
  const explanation = !model ? "שתי הנקודות חופפות. הזיזו אחד מהמחוונים כדי לקבוע כיוון."
    : x === 0 ? "הישר אנכי. אין לו שיפוע מוגדר כי השינוי האופקי אפס. לאחר הסיבוב מתקבל ישר אופקי."
    : y === 0 ? "הישר אופקי. הגובה נשאר קבוע. לאחר הסיבוב מתקבל ישר אנכי."
    : perpendicular ? "רבע סיבוב מחליף בין אורכי הניצבים והופך סימן אחד. מכפלת השיפועים היא מינוס אחת."
    : "בכל צעד ימינה הגובה " + (y > 0 ? "עולה" : "יורד") + " בקצב קבוע. חלקו את השינוי בגובה במספר הצעדים ימינה.";
  const angle = Math.atan2(-y, x) * 180 / Math.PI;
  // Extend both lines to the square frame, including diagonal corner points.
  const edge = model ? 132 * Math.hypot(x, y) / Math.max(x, Math.abs(y)) : 0;
  function reset() {
    setX(3);
    setY(3);
  }
  return (
    <section className={styles.lab} id="slope-lab" aria-labelledby="slope-title">
      <h2 id="slope-title">מה משתנה כשמסובבים ישר?</h2>
      <p>{perpendicular ? "סובבו את כיוון הישר הכחול ברבע סיבוב נגד כיוון השעון. נסו לנבא את שיפוע הישר הכתום המקווקו." : "הזיזו את הנקודה הכחולה. נסו לשנות את אורך הצעד בלי לשנות את השיפוע. הישר המקווקו מאונך לישר הכחול."}</p>
      <div className={styles.board}>
        <svg viewBox="-163 -151 326 302" role="img" aria-label={model ? `ישר דרך הראשית והנקודה עם ערך אופקי ${x} ואנכי ${y}. הנקודה אחרי סיבוב היא ${-y} בציר האופקי ו־${x} באנכי.` : explanation}>
          {grid.map(n => <path key={n} d={`M-132 ${n}h264 M${n} -132v264`} stroke={n ? "#dbe5ed" : "#53647b"} fill="none" />)}
          <g fontSize="13" fill="#334360" textAnchor="middle">
            <text x="148" y="4">x</text><text y="-137">y</text>
            {[24,120,-120].map(n=><g key={n}><text x={n} y="146">{n/24}</text><text x="-147" y={-n+4}>{n/24}</text></g>)}
          </g>
          {model && <>
            <path d={`M0 0H${x*24}V${-y*24}Z`} fill="#c3e7fb" stroke="#326087" strokeDasharray="3 3"/>
            <g transform={`rotate(${angle})`}>
              <path d={`M${-edge} 0H${edge}`} stroke="#114da3" strokeWidth="3"/>
              <path d={`M0 ${-edge}V${edge}`} stroke="#a6410c" strokeWidth="3" strokeDasharray="7 4"/>
              <path d="M0 -13H13V0" stroke="#293852" strokeWidth="2" fill="none"/>
            </g>
            <rect x={-24*y-6} y={-24*x-6} width="12" height="12" rx="2" fill="#a6410c"/>
          </>}
          <circle cx={24*x} cy={-24*y} r="7" fill="#114da3" stroke="white" strokeWidth="2"/>
        </svg>
        <div className={styles.controls}>
          <label>אתגר
            <select value={task} onChange={e=>{setTask(Number(e.target.value));reset();}}>
              <option value={0}>שיפוע חיובי</option><option value={1}>שיפוע שלילי</option><option value={2}>מקרה מיוחד</option>
            </select>
          </label>
          <strong>{targets[task][0]}</strong>
          <label>צעדים ימינה · {x}<input dir="ltr" type="range" min={0} max={5} value={x} onChange={e=>setX(+e.target.value)}/></label>
          <label>שינוי בגובה · <bdi>{y}</bdi><input dir="ltr" type="range" min={-5} max={5} value={y} onChange={e=>setY(+e.target.value)}/></label>
          <button type="button" onClick={reset}>איפוס הנקודה</button>
        </div>
      </div>
      <div role="status" aria-atomic="true" className={styles.feedback}>
        {model && <div><span>שיפוע כחול ● <bdi>{model.slope}</bdi></span><span>שיפוע כתום ■ <bdi>{model.normal}</bdi></span></div>}
        {success && <strong>הצלחתם! </strong>}{explanation}
      </div>
      <details key={task}><summary>רמז לאתגר</summary>{targets[task][1]}</details>
      <Link href={perpendicular ? "/learn/slope-rate-of-change#slope-lab" : "/learn/perpendicular-slopes-negative-reciprocal#slope-lab"}>
        {perpendicular ? "לחזרה על קצב שינוי בכיתות ח׳–ט׳" : "להעמקה בישרים מאונכים בכיתות י׳–י״ב"}
      </Link>
    </section>
  );
}
