"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ClockFace } from "@/components/learning/ClockFace";
import styles from "./practice-lab.module.css";
import clock from "./minute-lab.module.css";

const intervals = [[8, 5, 20], [3, 20, 30], [10, 0, 25], [7, 35, 40], [6, 15, 50], [1, 10, 55]];
const countdown = [[4, 50, 60], [9, 35, 60], [11, 55, 60], [12, 45, 60], [2, 30, 60], [8, 40, 60]];

function Reading({ hour, minute, label }: { hour: number; minute: number; label: string }) {
  const h = (hour + Math.floor(minute / 60)) % 12 || 12;
  const m = minute % 60;
  return (
    <div>
      <strong>{label}</strong>
      <ClockFace hour={h} minutes={m} description={`מחוג הדקות על ${m / 5 || 12}, מחוג השעות ${m ? "אחרי" : "על"} ${h}`} />
      <bdi dir="ltr">{h}:{String(m).padStart(2, "0")}</bdi>
    </div>
  );
}

export function MinuteLab({ until }: { until: boolean }) {
  const rounds = until ? countdown : intervals;
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const [hour, start, finish] = rounds[index];
  const answer = finish - start;
  const base = Math.max(5, answer - 5 * ((index + 1) % 3));
  const correct = pick === answer;
  function reset() {
    setPick(null);
    first.current?.focus();
  }
  return (
    <section id="minute-lab" className={styles.lab} lang="he" dir="rtl" aria-labelledby="minute-question">
      <h2 id="minute-question">{until ? "כמה דקות נשארו עד השעה העגולה?" : "כמה דקות עברו בהפסקה?"}</h2>
      <p>עקבו אחרי המחוג הארוך בכיוון השעון. כל קפיצה ממספר למספר נמשכת חמש דקות.</p>
      <strong>סיבוב {index + 1} מתוך {rounds.length}</strong>
      <div className={clock.clocks}>
        <Reading label={until ? "עכשיו" : "תחילת ההפסקה"} hour={hour} minute={start} />
        <Reading label={until ? "השעה הבאה" : "סוף ההפסקה"} hour={hour} minute={finish} />
      </div>
      <div className={styles.row} role="group" aria-label="מספר הדקות">
        {[base, base+5, base+10].map((n,i) => (
          <button type="button" key={i} ref={i === 0 ? first : null}
            onClick={() => setPick(n)} aria-pressed={pick === n}>{n}</button>
        ))}
      </div>
      <p role="status" className={styles.feedback}>
        {correct ? <>נכון! {until && "בשעה עגולה מסתיים סיבוב של 60 דקות. "}
          <bdi dir="ltr">{finish} − {start} = {answer}</bdi> דקות.
          {answer === 5 ? " קפיצה אחת של חמש דקות." : <> מספר הקפיצות הוא {answer / 5}.</>}</>
          : pick === null ? "בחרו את מספר הדקות." : "נסו שוב. התחילו לספור רק אחרי הקפיצה הראשונה."}
      </p>
      <div className={styles.row}>
        <button type="button" disabled={!correct} onClick={() => {
          setIndex((index + 1) % rounds.length);
          reset();
        }}>{index === rounds.length - 1 ? "לשחק שוב" : "לסיבוב הבא"}</button>
        <button type="button" disabled={pick === null} onClick={reset}>ניקוי הבחירה</button>
      </div>
      <Link href={until ? "/learn/elapsed-minutes-within-hour#minute-lab" : "/learn/minutes-to-next-hour#minute-lab"}>
        {until ? "תרגול נוסף · כמה זמן נמשכה ההפסקה?" : "לאתגר הבא · כמה דקות נשארו עד השעה העגולה?"}
      </Link>
    </section>
  );
}
