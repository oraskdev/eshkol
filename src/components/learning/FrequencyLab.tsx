"use client";

import { useState } from "react";
import styles from "./PercentLab.module.css";
import tiles from "./FrequencyLab.module.css";

type Mode = "mean-from-frequency-table" | "median-from-frequency-table" | "simple-random-sample-lottery";

export function FrequencyLab({ mode }: { mode: Mode }) {
  const draw = mode === "simple-random-sample-lottery";
  const median = mode === "median-from-frequency-table";
  const [count, setCount] = useState(3);
  const times = Array.from({length:10}, (_,i) => i < 8-count ? 2 : i < 10-count ? 6 : 8);
  const total = times.reduce((sum, n) => sum+n, 0);
  const [left, right] = times.slice(4,6);
  return <section id="frequency-lab" className={styles.lab} aria-labelledby="frequency-title">
    <h2 id="frequency-title">{draw ? "מה הסיכוי שהכרטיס שלי יעלה?" :
      median ? "מתי החציון משתנה?" : "איך השכיחות משנה את הממוצע?"}</h2>
    <p>{draw
      ? "מגרילים מתוך עשרה כרטיסים שונים בלי החזרה. לכל קבוצה בגודל שבחרתם יש אותו סיכוי לעלות. שנו את מספר הכרטיסים שמוציאים ובדקו מתי הסיכוי של כרטיס מסוים מגיע לחצי."
      : "מדדנו עשרה זמני המתנה. שתיים מההמתנות נמשכו שש דקות כל אחת. העבירו המתנה אחת בכל פעם משתי דקות לשמונה דקות. "+(median
        ? "עקבו אחרי המקומות החמישי והשישי בשורה המסודרת משמאל לימין."
        : "בכמה דקות גדל הסכום בכל צעד? נסו לנבא בכמה יגדל הממוצע.")}</p>
    <label htmlFor="frequency-input">{draw ? "מספר הכרטיסים שמוציאים" : "מספר ההמתנות של שמונה דקות"} · {count}</label>
    <input id="frequency-input" type="range" dir="ltr" min={draw ? 1 : 0} max={draw ? 10 : 8}
      step={1} value={count} onChange={e=>setCount(e.target.valueAsNumber)} />
    <div className={tiles.row} aria-hidden="true">
      {Array.from({length:10},(_,i)=><span key={i} className={(draw ? i<count : median && (i===4 || i===5)) ? tiles.selected : undefined}>
        {draw ? (i<count ? "✓" : "–") : times[i]}
      </span>)}
    </div>
    <output htmlFor="frequency-input" aria-live="polite" aria-atomic="true">
      {draw ? <>
        <span>נבחרים {count} מתוך 10 כרטיסים. הסימונים מציגים את גודל המדגם בלבד.</span>
        <strong>סיכוי ההכללה באחוזים <bdi dir="ltr">{count} ÷ 10 × 100 = {count*10}</bdi></strong>
        <span>{count===10 ? "כל הכרטיסים יעלו בוודאות." : count===5 ? "סיכוי שווה להיכלל ולהישאר בחוץ." :
          count<5 ? "סביר יותר שהכרטיס יישאר בחוץ." : "סביר יותר שהכרטיס ייכלל במדגם."}</span>
      </> : <>
        <span>זמנים בדקות לפי הסדר · <bdi dir="ltr">{times.join(", ")}</bdi></span>
        {median ? <>
          <strong>חציון בדקות <bdi dir="ltr">({left} + {right}) ÷ 2 = {(left+right)/2}</bdi></strong>
          <span>{left===right ? "שתי ההמתנות שבמרכז זהות, והחציון שווה לזמן הזה." : "החציון נמצא באמצע בין שני הזמנים המרכזיים, גם אם אף אחד לא המתין בדיוק כך."}</span>
        </> : <>
          <span>סכום בדקות · <bdi dir="ltr">{8-count} × 2 + 2 × 6 + {count} × 8 = {total}</bdi></span>
          <strong>ממוצע בדקות <bdi dir="ltr">{total} ÷ 10 = {total/10}</bdi></strong>
          <span>כל מעבר משתי דקות לשמונה מוסיף שש דקות לסכום ולכן 0.6 דקות לממוצע.</span>
        </>}
      </>}
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={()=>setCount(draw ? 1 : 0)}>{draw ? "כרטיס יחיד" : "בלי המתנות ארוכות"}</button>
      <button type="button" onClick={()=>setCount(5)}>{draw ? "מחצית הכרטיסים" : "חמש המתנות ארוכות"}</button>
      <button type="button" onClick={()=>setCount(3)}>איפוס</button>
    </div>
  </section>;
}
