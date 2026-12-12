"use client";

import { useState } from "react";
import styles from "./PercentLab.module.css";

export function SampleLab({ repeated }: { repeated: boolean }) {
  const [count, setCount] = useState(6);
  const estimate = count * 10;
  const low = Math.min(40, estimate);
  const high = Math.max(80, estimate);

  return <section id="sample-lab" aria-labelledby="sample-title" className={styles.lab}>
    <h2 id="sample-title">{repeated ? "מתי סבב נוסף משנה את הטווח?" : "כמה ספרי שירה יש בספרייה?"}</h2>
    <p>{repeated
      ? "בכל סבב מגרילים 20 כרטיסים מתוך 200 ומחזירים אותם בסוף הסבב. בשני הסבבים הראשונים מצאנו 4 ו־8 כרטיסים מסומנים. נסו לשנות את תוצאת הסבב השלישי."
      : "בדוגמה שלנו הגרלנו 20 ספרים מתוך 200. הזיזו את המחוון כדי לבדוק איך תוצאות שונות במדגם משנות את האומדן לאוסף כולו."}</p>
    <label htmlFor="sample-count">{repeated ? "כרטיסים מסומנים בסבב השלישי" : "ספרי שירה במדגם"} · {count} מתוך 20</label>
    <input id="sample-count" type="range" dir="ltr" min={0} max={20} value={count}
      onChange={e => setCount(e.target.valueAsNumber)} />
    <div className={styles.blocks} aria-hidden="true">
      {Array.from({length:20}, (_,i) => <span key={i} className={i < count ? styles.on : styles.off} />)}
    </div>
    <output aria-live="polite" aria-atomic="true" htmlFor="sample-count">
      {repeated ?
        <>
          <span>האומדנים לפי סדר הסבבים הם 40, 80 ו־{estimate} כרטיסים.</span>
          <strong>טווח האומדנים <bdi dir="ltr">{high} − {low} = {high-low}</bdi></strong>
          <span>{estimate < 40 ? "הקצה התחתון ירד." : estimate > 80 ? "הקצה העליון עלה." : "שני הקצוות נשארו במקומם."}</span>
        </> :
        <>
          <span>ספרי השירה הם {count * 5}% מהמדגם.</span>
          <strong>אומדן לספרי שירה <bdi dir="ltr">{count} ÷ 20 × 200 = {estimate}</bdi></strong>
          <span>האומדן כולל את ספרי המדגם. בספירה מלאה התוצאה יכולה להיות שונה.</span>
        </>}
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={() => setCount(repeated ? 2 : 0)}>{repeated ? "נסו שניים" : "אף ספר"}</button>
      <button type="button" onClick={() => setCount(10)}>חצי מהמדגם</button>
      <button type="button" onClick={() => setCount(6)}>איפוס</button>
    </div>
  </section>;
}
