"use client";

import { useState } from "react";
import Link from "next/link";
import { chanceText, distribution } from "@/lib/learning/chance-lab";
import styles from "./ChanceLab.module.css";

export function ChanceLab({ exact }: { exact: boolean }) {
  const [n, setN] = useState(4);
  const [p, setP] = useState(50);
  const [k, setK] = useState(exact ? 2 : 1);
  const [tail, setTail] = useState(!exact);
  const weights = distribution(n, p / 100);
  const included = (i: number) => tail ? i >= k : i === k;
  const total = weights.filter((_, i) => included(i)).reduce((sum, w) => sum + w, 0);
  const other = exact ? "independent-events-at-least-one" : "binomial-probability-exactly-k";
  return <section id="chance-lab" className={styles.lab} aria-labelledby="chance-title">
    <h2 id="chance-title">{exact ? "בדיוק כמה הצלחות?" : "מה הסיכוי להצלחה אחת לפחות?"}</h2>
    <p>דמיינו גלגל עם עשר גזרות שוות. נחיתה על גזרה כחולה היא הצלחה. הסיבובים בלתי תלויים והגלגל אינו משתנה ביניהם.</p>
    <div className={styles.panel}>
      <div className={styles.inputs}>
        <label>מספר סיבובים
          <select value={n} onChange={e => {
            const count = Number(e.target.value);
            setN(count);
            setK(Math.min(count, k));
          }}>
            {[2,3,4,5,6,7,8].map(x => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>סיכוי לכחול בסיבוב
          <select value={p} onChange={e => setP(Number(e.target.value))}>
            {[10,20,30,40,50,60,70,80,90].map(x => <option key={x} value={x}>{x}%</option>)}
          </select>
        </label>
      </div>
      <div className={styles.wheel} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <span key={i} data-blue={i < p / 10} />)}
      </div>
      <div className={styles.modes} role="group" aria-label="סוג החישוב">
        <button type="button" aria-pressed={!tail} onClick={() => setTail(false)}>בדיוק</button>
        <button type="button" aria-pressed={tail} onClick={() => setTail(true)}>לפחות</button>
      </div>
      <div role="status" aria-atomic="true" className={styles.result}>
        <strong dir="ltr">{chanceText(total)}</strong>
        <span>{tail ? "לפחות" : "בדיוק"} {k === 1 ? "הצלחה אחת" : k + " הצלחות"} מתוך {n}</span>
      </div>
      <p>{tail && k === 1 ? <>כל האפשרויות חוץ מאפס הצלחות נכללות בחישוב. הסיכוי לאפס הוא <bdi dir="ltr">{chanceText(weights[0])}</bdi>.</> :
        tail ? "מחברים את ההסתברויות מהשורה שבחרתם עד לשורה האחרונה." :
        "רק השורה שבחרתם נכללת בחישוב. הצלחות נוספות כבר משנות את התוצאה."}</p>
      <p>בחרו שורה לפי מספר ההצלחות. סימן ✓ מציין אילו שורות נכללות בתוצאה.</p>
      <div className={styles.rows} role="group" aria-label="מספר הצלחות">
        {weights.map((w, i) => <button key={i} type="button" aria-pressed={i === k}
          data-included={included(i)} onClick={() => setK(i)}>
          <span><span aria-hidden="true">{included(i) ? "✓ " : ""}</span>{i}</span>
          <span className={styles.track} aria-hidden="true"><span style={{ width: (100 * w) + "%" }} /></span>
          <bdi dir="ltr">{chanceText(w)}</bdi>
          <span className={styles.reader}>{included(i) ? "נכלל" : "מחוץ לחישוב"}</span>
        </button>)}
      </div>
      <p>החישוב נעשה לפני עיגול האחוזים לתצוגה.</p>
      <button type="button" onClick={() => {setN(4);setP(50);setK(exact ? 2 : 1);setTail(!exact);}}>איפוס הניסוי</button>
    </div>
    <p>{exact ? "נסו ארבעה סיבובים עם חמש גזרות כחולות. מה נוסף לחישוב כשעוברים מבדיוק שתי הצלחות לשתיים לפחות?" :
      "השוו בין שניים לארבעה סיבובים כשיש רק גזרה כחולה אחת. האם הכפלת מספר הסיבובים מכפילה את הסיכוי להצלחה אחת לפחות?"}</p>
    <p><Link href={"/learn/" + other + "#chance-lab"}>{exact ? "לתרגול המאורע המשלים ואי תלות" : "להשוואה עם מספר מדויק של הצלחות בהתפלגות בינומית"}</Link></p>
    {exact ? <a href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm">נוסחת ההתפלגות הבינומית במדריך NIST (באנגלית)</a>
      : <a href="https://www.probabilitycourse.com/chapter1/1_4_1_independence.php">הגדרת אי תלות ודוגמאות בספר המבוא להסתברות (באנגלית)</a>}
  </section>;
}
