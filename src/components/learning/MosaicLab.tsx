"use client";

import Link from "next/link";
import { useState } from "react";
import { mosaic } from "@/lib/learning/mosaic-lab";
import styles from "./MosaicLab.module.css";

const goals = [
  ["בנו מקבילית בשטח 30 בהזזה של 2 ימינה.", "איזה גובה כפול שש נותן שלושים?"],
  ["שמרו על שטח 30 והפכו את המקבילית למלבן.", "החזירו את הצלע העליונה בדיוק מעל הבסיס."],
  ["הזיזו 3 ימינה ומצאו גובה שייתן שטח 18.", "חלקו את השטח המבוקש באורך הבסיס."],
];
const triangles = [
  ["מצאו משולש ששטחו 22 משבצות.", "הציבו את הקודקוד העליון במרחק 2 משמאל ונסו גבהים שונים מימין."],
  ["הזיזו את הקודקוד העליון למרחק 5 משמאל וקבלו שטח 19.", "סכום שלוש הפינות צריך להיות 29."],
  ["הרימו את הקודקוד הימני לגובה 4 וקבלו שטח 16.", "חפשו מיקום שבו שתי הפינות העליונות מכסות יחד 16."],
];
export function MosaicLab({ triangle }: { triangle: boolean }) {
  const [x, setX] = useState(1);
  const [y, setY] = useState(triangle ? 3 : 4);
  const [step, setStep] = useState(0);
  const [hint, setHint] = useState(false);
  const { corners, area, solved } = mosaic(triangle, x, y);
  const [goal, clue] = (triangle ? triangles : goals)[step];
  const ready = solved[step];
  const tipX = 30 + x * 24;
  const top = 166 - y * 24;
  const description = triangle
    ? `במלבן שמונה על שש משבצות, שטחי שלוש הפינות הם ${corners.join(", ")}. שטח המשולש ${area}.`
    : `בסיס שש, גובה ${y}, הזזה ימינה ${x}. השטח ${area} משבצות.`;
  const target = triangle ? "rectangle-pushed-parallelogram-area" : "grid-triangle-enclosing-rectangle";
  function advance() {
    setStep((step + 1) % 3);
    setHint(false);
    if (step === 2) { setX(1); setY(triangle ? 3 : 4); }
  }
  return <section className={styles.lab} id="mosaic-lab" aria-labelledby="mosaic-heading">
    <h2 id="mosaic-heading">כמה משבצות יש בצורה?</h2>
    <p>{triangle ? "הזיזו שני קודקודים. כדי למצוא את השטח הכחול, החסירו מהמלבן את שלוש הפינות הצבעוניות." : "הזיזו את הצלע העליונה. מתי ההטיה משנה את השטח הכחול? הקו המקווקו מראה את הגובה."}</p>
    <div className={styles.stage}>
      <svg viewBox="0 0 276 192" role="img" aria-label={description}>
        <defs><pattern id="mosaic-grid" width="24" height="24" patternUnits="userSpaceOnUse" x="30" y="22">
          <path d="M0 24V0H24" fill="none" stroke="#375879" strokeWidth="1" />
        </pattern></defs>
        {triangle ? <>
          <rect x="30" y="22" width="192" height="144" fill="#ffe2a9" stroke="#73571d"/>
          <path d={`M${tipX} 22H222V${top}Z`} fill="#d9cafa"/>
          <path d={`M30 166H222V${top}Z`} fill="#b7ead8"/>
          <polygon points={`30,166 ${tipX},22 222,${top}`} fill="#6cbaff" stroke="#073b79" strokeWidth="2"/>
        </> : <>
          <rect x="30" y={top} width="144" height={24*y} stroke="#734d08" fill="#ffe2a9"/>
          <polygon points={`30,166 174,166 ${tipX+144},${top} ${tipX},${top}`} fill="#81c6ff" strokeWidth="2" stroke="#073b79"/>
        </>}
        <rect x="30" y="22" width={triangle ? 192 : 216} height="144" fill="url(#mosaic-grid)"/>
        {!triangle && <path d={`M${tipX} ${top}V166m0 -9h9v9`} stroke="#142e51" strokeDasharray="4 2" strokeWidth="2" fill="none"/>}
        {[[tipX,triangle ? 22 : top],[triangle ? 222 : tipX+144,top]].map(([cx,cy],i)=>
          <circle key={i} cx={cx} cy={cy} r="5" fill="#073b79" stroke="white" strokeWidth="2"/>)}
        <text x={triangle ? 126 : 102} y="184" textAnchor="middle" fill="#102f53">{triangle ? 8 : 6}</text>
        <text x="16" y={triangle ? 100 : 171-12*y} textAnchor="middle" fill="#102f53">{triangle ? 6 : y}</text>
      </svg>
      <div className={styles.knobs}>
        <label>{triangle ? "קודקוד עליון משמאל" : "הזזה ימינה"} <b>{x}</b>
          <input type="range" dir="ltr" min={triangle ? 1 : 0} max={triangle ? 7 : 3} value={x} onChange={e=>setX(+e.target.value)}/>
        </label>
        <label>{triangle ? "גובה הקודקוד הימני" : "גובה המקבילית"} <b>{y}</b>
          <input type="range" dir="ltr" min="1" max={triangle ? 5 : 6} value={y} onChange={e=>setY(+e.target.value)}/>
        </label>
      </div>
    </div>
    <div role="status" aria-atomic="true">
      <p className={styles.math}>שטח במשבצות <bdi dir="ltr">{triangle ? `48 − ${corners.join(" − ")}` : `6 × ${y}`} = {area}</bdi></p>
      <strong>אתגר {step+1} מתוך 3</strong> · {goal} {ready && <strong>הצלחתם!</strong>}
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={()=>setHint(!hint)} aria-expanded={hint}>{hint ? "הסתרת רמז" : "רמז"}</button>
      <button type="button" disabled={!ready} onClick={advance}>{step === 2 ? "משחק חוזר" : "לאתגר הבא"}</button>
    </div>
    {hint && <p>{clue}</p>}
    <Link href={`/learn/${target}#mosaic-lab`}>{triangle ? "נסו להזיז צלע במקבילית" : "נסו למצוא שטח משולש בתוך מלבן"}</Link>
  </section>;
}
