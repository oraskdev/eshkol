"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./PercentLab.module.css";
import visual from "./ImageSizeLab.module.css";

export function ImageSizeLab({ print }: { print:boolean }) {
  const initial = print ? 200 : 40;
  const [value, setValue] = useState(initial);
  const width = 1200/value;
  const size = 800*value/100;
  return <section id="image-size-lab" className={styles.lab} aria-labelledby="image-size-title">
    <h2 id="image-size-title">{print ? "איך תיראה הגלויה על הדף?" : "האם התמונה תיכנס להודעה?"}</h2>
    <p>{print
      ? "בגלויה יש 1200 פיקסלים לרוחב ו־800 לגובה. המסגרת מייצגת דף של 12 על 8 אינצ׳ים. שנו את צפיפות ההדפסה בלי להוסיף או למחוק פיקסלים. מתי הגלויה תכסה רבע משטח הדף?"
      : "קובץ המקור תופס 800 ק״ב. להודעה אפשר לצרף קובץ אחד עד 240 ק״ב. שנו את גודל העותק ובדקו מה האחוז הגדול ביותר שאפשר להשאיר."}</p>
    <label htmlFor="image-size-input">{print ? "פיקסלים לאינץ׳" : "אחוז מנפח המקור שנשאר"} · {value}</label>
    <input id="image-size-input" type="range" dir="ltr" min={print ? 100 : 5} max={print ? 400 : 100}
      step={print ? 50 : 5} value={value} onChange={e=>setValue(e.target.valueAsNumber)} />
    {print ? <div className={visual.paper} aria-hidden="true">
      <div style={{width:10000/value+"%"}} />
    </div> : <div className={visual.bar} aria-hidden="true">
      <div style={{width:value+"%"}} />
    </div>}
    <output htmlFor="image-size-input" aria-live="polite" aria-atomic="true">
      {print ? <>
        <strong>רוחב באינצ׳ים <bdi dir="ltr">1200 ÷ {value} {1200%value ? "≈" : "="} {Number(width.toFixed(2))}</bdi></strong>
        <span>גובה באינצ׳ים · <bdi dir="ltr">800 ÷ {value} {800%value ? "≈" : "="} {Number((800/value).toFixed(2))}</bdi></span>
        <span>{value===200 ? "כעת כל צלע היא חצי מהצלע המתאימה בדף. חצי כפול חצי נותן רבע מהשטח." :
          value<200 ? "הגלויה מכסה יותר מרבע מהדף. נסו להגדיל את הצפיפות." : "הגלויה מכסה פחות מרבע מהדף. נסו להקטין את הצפיפות."}</span>
      </> : <>
        <strong>גודל העותק בק״ב <bdi dir="ltr">800 × {value} ÷ 100 = {size}</bdi></strong>
        <span>נחסכו {800-size} ק״ב ביחס למקור. הקו מסמן את מגבלת הצירוף.</span>
        <span>{size===240 ? "העותק מתאים בדיוק למגבלה." : size<240 ? "נותרו עוד "+(240-size)+" ק״ב עד למגבלה." : "צריך להפחית עוד "+(size-240)+" ק״ב כדי לצרף את הקובץ."}</span>
        <span>גודל הקובץ לבדו לא מגלה אם אפשר לשחזר את כל פרטי התמונה.</span>
      </>}
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={()=>setValue(100)}>{print ? "מילוי הדף" : "גודל המקור"}</button>
      <button type="button" onClick={()=>setValue(print ? 300 : 30)}>{print ? "צפיפות של 300" : "בדיוק במגבלה"}</button>
      <button type="button" onClick={()=>setValue(initial)}>איפוס</button>
    </div>
    <p><Link prefetch={false} href={print ? "/learn/lossy-vs-lossless-files" : "/learn/pixel-density-print-size"}>
      {print ? "איך מקטינים קובץ ומה עלול ללכת לאיבוד?" : "מה הקשר בין מספר הפיקסלים לגודל ההדפסה?"}
    </Link></p>
  </section>;
}
