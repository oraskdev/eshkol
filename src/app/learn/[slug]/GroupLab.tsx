"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import garden from "./group-lab.module.css";

// Adjacent division rounds keep the same equation but change the unknown.
const division = [[3,4],[4,3],[5,3],[3,5],[4,6],[6,4]];
const multiplication = [[3,4],[5,2],[2,7],[4,5],[6,3],[3,8]];

export function GroupLab({ divide }: { divide: boolean }) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const rounds = divide ? division : multiplication;
  const [trays, size] = rounds[index];
  const total = trays * size;
  const packing = divide && index % 2 === 1;
  const answer = divide ? (packing ? trays : size) : total;
  const unit = packing ? "מגשים" : divide ? "זרעים בכל מגש" : "זרעים בסך הכול";
  const correct = pick === answer;
  const grouped = !divide || correct;
  const options = [answer, answer + 1, answer - 1];
  const prompt = packing ? "יש " + total + " זרעים. שמים " + size + " זרעים בכל מגש. כמה מגשים נמלא?"
    : divide ? "מחלקים " + total + " זרעים שווה בשווה בין " + trays + " מגשים. כמה זרעים יהיו בכל מגש?"
    : "יש " + trays + " מגשים ובכל אחד " + size + " זרעים. כמה זרעים יש בסך הכול?";
  function reset() {
    setPick(null);
    first.current?.focus();
  }
  return (
    <section id="group-lab" className={styles.lab} lang="he" dir="rtl" aria-labelledby="garden-title">
      <h2 id="garden-title">{divide ? "מחלקים זרעים במשתלה" : "סופרים זרעים במגשים"}</h2>
      <strong>משימה {index + 1} מתוך {rounds.length}</strong>
      <p id="seed-question" aria-live="polite">{prompt}</p>
      <div className={garden.plot} aria-hidden="true">
        {Array.from({length: grouped ? trays : 1}, (_, t) =>
          <span key={t} className={grouped ? garden.tray : garden.pile}>
            {Array.from({length: grouped ? size : total}, (_, s) => <i key={s} />)}
          </span>)}
      </div>
      <div role="group" aria-label={unit} aria-describedby="seed-question" className={styles.row}>
        {options.map((_, i) => {
          const n = options[(i + index + 2) % options.length];
          return <button type="button" key={i} ref={i === 0 ? first : null}
            aria-label={n + " " + unit} aria-pressed={pick === n} onClick={() => setPick(n)}>{n}</button>;
        })}
      </div>
      <div role="status" className={styles.feedback}>
        {correct ? <>
          <p>נכון! {answer} {unit}. יש {trays} מגשים ובכל אחד {size} זרעים.</p>
          <bdi dir="ltr">{divide ? total + " ÷ " + (packing ? size : trays) + " = " + answer :
            Array(trays).fill(size).join(" + ") + " = " + total}</bdi>
          <br /><bdi dir="ltr">{trays} × {size} = {total}</bdi>
        </> : pick === null ? "בחרו מספר. התשובה תציין כמה " + unit + "." :
          <>נסו שוב. {packing ? "ספרו כמה פעמים אפשר להוציא " + size + " זרעים מהערימה." :
            divide ? "תנו זרע אחד לכל מגש בכל סיבוב. כמה סיבובים דרושים?" :
              "הוסיפו " + size + " לכל מגש שסיימתם לספור."}</>}
      </div>
      <div className={styles.row}>
        <button type="button" disabled={!correct} onClick={() => {
          setIndex((index + 1) % rounds.length);
          reset();
        }}>{index === rounds.length - 1 ? "לשחק שוב" : "למשימה הבאה"}</button>
        <button type="button" disabled={pick === null} onClick={reset}>ניקוי הבחירה</button>
      </div>
      <Link href={divide ? "/learn/equal-groups-times-story#group-lab" : "/learn/division-question-units#group-lab"}>
        {divide ? "חזרה לכפל בקבוצות שוות" : "לאתגר הבא · חילוק זרעים למגשים"}
      </Link>
    </section>
  );
}
