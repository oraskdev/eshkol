"use client";

import { useState } from "react";
import styles from "./PercentLab.module.css";

export function PercentLab({ uptime }: { uptime: boolean }) {
  const initial = uptime ? 9 : 184;
  const [value, setValue] = useState(initial);
  const count = uptime ? 60 - value : Math.abs(value - 200);
  const base = uptime ? 60 : 200;
  const percent = count * 100 / base;
  const caption = uptime ? "דקות השבתה" : "אומדן במטרים";

  return <section id="percent-lab" className={styles.lab} aria-labelledby="percent-title">
    <h2 id="percent-title">{uptime ? "כמה דקות המדפסת זמינה?" : "מה משתנה כשעוברים את האורך המדוד?"}</h2>
    <p>{uptime
      ? "שעת המעקב מחולקת ל־20 חלקים בני שלוש דקות. הזיזו את המחוון ובדקו כמה חלקים נשארים זמינים."
      : "אורך המסלול הוא 200 מטרים. נסו שני אומדנים במרחק שווה משני צדי הערך הזה והשוו את אחוזי השגיאה."}</p>
    <label htmlFor="percent-range">{caption} · {value}</label>
    <input id="percent-range" type="range" dir="ltr" min={uptime ? 0 : 150} max={uptime ? 60 : 250}
      step={uptime ? 3 : 2} value={value} onChange={e => setValue(e.target.valueAsNumber)} />
    {uptime ?
      <div className={styles.blocks} aria-hidden="true">
        {Array.from({length:20}, (_,i) => <span key={i} className={i < count / 3 ? styles.on : styles.off}/>)}
      </div> :
      <div className={styles.axis} dir="ltr" aria-hidden="true">
        <span style={{left: Math.min(value - 150, 50) + "%", width: count + "%"}}/>
        <i style={{left: (value - 150) + "%"}}/>
      </div>}
    <output aria-live="polite" aria-atomic="true">
      <span>{uptime ? `${count} דקות זמינות מתוך 60 · ${count / 3} חלקים מלאים` :
        count === 0 ? "האומדן שווה לערך המדוד." :
        `האומדן ${value < 200 ? "נמוך" : "גבוה"} ב־${count} מטרים מהערך המדוד.`}</span>
      <strong>{uptime ? "זמינות" : "אחוז השגיאה"} <bdi dir="ltr">{count} ÷ {base} × 100 = {percent}%</bdi></strong>
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={() => setValue(uptime ? 0 : 200)}>{uptime ? "בלי השבתה" : "אומדן מדויק"}</button>
      <button type="button" onClick={() => setValue(uptime ? 30 : 400 - value)}>{uptime ? "חצי שעה" : "אומדן בצד השני"}</button>
      <button type="button" onClick={() => setValue(initial)}>איפוס</button>
    </div>
  </section>;
}
