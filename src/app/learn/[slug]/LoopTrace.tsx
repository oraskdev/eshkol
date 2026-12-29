"use client";

import Link from "next/link";
import { useState } from "react";
import { runs } from "@/lib/learning/loop-trace";
import { revealControl } from "@/components/learning/reveal-control";
import styles from "./loop-trace.module.css";

export function LoopTrace() {
  const [run, setRun] = useState(runs[0]);
  const [step, setStep] = useState(0);
  const { start, rows, code } = run;
  const printed = step > rows.length;
  const current = rows[step - 1];
  const score = rows.at(-1)?.after ?? start;

  return <section id="loop-trace" className={styles.lab} aria-labelledby="trace-title" onFocus={revealControl}>
    <h2 id="trace-title">מריצים את המשחק על הנייר</h2>
    <p>בחרו משחק ונסו לחזות מה יודפס. בפייתון, כשמעבירים לפונקציה <bdi dir="ltr">range</bdi> מספר חיובי אחד, הספירה מתחילה באפס ונעצרת לפני המספר שבסוגריים.</p>
    <div role="group" aria-label="בחירת משחק" className={styles.controls}>
      {runs.map(item => <button key={item.label} type="button" aria-pressed={run === item}
        onClick={() => { setRun(item); setStep(0); }}>{item.label}</button>)}
    </div>
    <pre dir="ltr" className={styles.code}><code>{code}</code></pre>
    <p>השורה המוזחת מעדכנת את הניקוד בכל תור. שורת ההדפסה נמצאת מחוץ ללולאה.</p>
    <div className={styles.controls}>
      <button type="button" aria-disabled={printed} onClick={() => !printed && setStep(step + 1)}>
        {step < rows.length ? "לתור הבא" : "הדפסת התוצאה"}
      </button>
      <button type="button" aria-disabled={!step} onClick={() => step && setStep(step - 1)}>צעד אחורה</button>
      <button type="button" onClick={() => setStep(0)}>להתחלה</button>
    </div>
    <p role="status" aria-atomic="true" className={styles.result}>
      {printed ? <>הפלט הוא <strong>{score}</strong>. {rows.length
        ? <>בוצעו {rows.length} חזרות. הערך האחרון של המונה היה {rows.length - 1}.</>
        : <>לא בוצעו חזרות. המונה לא קיבל ערך והניקוד נשאר כפי שהיה בתחילת המשחק.</>}</>
        : current ? <>מונה {current.i} · הניקוד השתנה מ־{current.before} ל־{current.after}. {step === 1 ? "בוצעה חזרה אחת" : <>עד עכשיו בוצעו {step} חזרות</>}.</>
        : <>הניקוד ההתחלתי הוא {start}. טרם בוצעו חזרות.</>}
    </p>
    {step > 0 && rows.length > 0 && <table>
      <caption>טבלת מעקב אחר הניקוד</caption>
      <thead><tr><th scope="col">מונה <bdi>i</bdi></th><th scope="col">לפני</th><th scope="col">אחרי</th></tr></thead>
      <tbody>{rows.slice(0, step).map(row => <tr key={row.i}>
        <th scope="row">{row.i}</th><td>{row.before}</td><td>{row.after}</td>
      </tr>)}</tbody>
    </table>}
    <p><a href="https://docs.python.org/3/tutorial/controlflow.html#the-range-function" dir="auto">הסבר על הפונקציה range בתיעוד פייתון (באנגלית)</a></p>
    <Link href="/learn/off-by-one-loop-trace">איך מוצאים טעות של חזרה אחת בלולאה?</Link>
  </section>;
}
