"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./pair-lab.module.css";

const single = [[5, 0], [8, 0], [12, 0], [1, 0], [17, 0], [20, 0]];
const together = [[3, 5], [4, 7], [6, 6], [9, 5], [8, 9], [11, 9]];

function Tray({ red, blue = 0 }: { red: number; blue?: number }) {
  const count = red + blue;
  return (
    <div className={styles.tray} aria-hidden="true">
      {Array.from({ length: Math.ceil(count / 2) }, (_, i) => (
        <span key={i} className={red === 2*i+1 && blue > 0 ? styles.bridge : ""}>
          {[2*i, 2*i+1].map(n => <i key={n} className={
            n === count ? styles.empty : n < red ? styles.red : styles.blue
          } />)}
        </span>
      ))}
    </div>
  );
}

export function PairLab({ combine }: { combine: boolean }) {
  const rounds = combine ? together : single;
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const [a, b] = rounds[index];
  const total = a + b;
  const pairs = Math.floor(total / 2);
  const answer = combine ? pairs : total % 2;
  const start = pairs - index % 3;
  const choices = combine ? [start, start + 1, start + 2] : [0, 1];
  const correct = pick === answer;
  const last = index === rounds.length - 1;
  const bridge = a % 2 === 1 && b % 2 === 1;
  const result = total % 2 ? "נשאר פרי אחד לבד. המספר אי־זוגי." : "לכל פרי יש בן זוג. המספר זוגי.";
  return (
    <section className={styles.lab} id="pair-lab" dir="rtl" lang="he" aria-labelledby="pair-title">
      <h2 id="pair-title">{combine ? "כַּמָּה זוּגוֹת יֵשׁ בְּיַחַד?" : "מִי נִשְׁאַר בְּלִי בֶּן זוּג?"}</h2>
      <p>{combine
        ? "סופרים את הזוגות בשני המגשים. מותר לצרף פרי אדום לפרי כחול. כמה זוגות שלמים יהיו אחרי שנאחד את המגשים?"
        : "בכל מסגרת יש מקום לשני פירות. כמה פירות נשארו בלי בן זוג?"}</p>
      <div className={styles.board}>
        <strong>סיבוב {index + 1} מתוך {rounds.length}</strong>
        {correct && combine ? <>
          <p>ביחד · <bdi dir="ltr">{a} + {b} = {total}</bdi></p>
          <Tray red={a} blue={b} />
        </> : <>
          <p>{a === 1 ? "פרי אדום אחד" : a + " פירות אדומים"}</p>
          <Tray red={a} />
          {combine && <><p>{b} פירות כחולים</p><Tray red={0} blue={b} /></>}
        </>}
      </div>
      <div className={styles.row} role="group" aria-label={combine ? "מספר הזוגות" : "מספר הפירות בלי בן זוג"}>
        {choices.map((n,i) => <button type="button" key={i} ref={i === 0 ? first : null}
          onClick={() => setPick(n)} aria-pressed={pick === n}>{n}</button>)}
      </div>
      <p role="status" className={styles.feedback}>
        {correct ? <>נכון! {combine && (bridge ? "שני הפירות הבודדים יצרו זוג חדש. " : "לא נוצר זוג נוסף. ")}
          {pairs > 0 && <>מספר הזוגות הוא {pairs}. </>}{result}</>
          : pick !== null ? (combine ? "נסו שוב. האם יש פרי בודד בכל אחד מהמגשים?" : "נסו שוב. חפשו מסגרת עם מקום ריק.")
          : "בחרו תשובה כדי לבדוק."}
      </p>
      <div className={styles.row}>
        <button type="button" disabled={!correct} onClick={() => {
          setPick(null);
          setIndex(last ? 0 : index + 1);
          first.current?.focus();
        }}>{last ? "לשחק שוב" : "לסיבוב הבא"}</button>
        <button type="button" disabled={pick === null} onClick={() => {
          setPick(null);
          first.current?.focus();
        }}>ניקוי הבחירה</button>
      </div>
      <Link href={combine ? "/learn/even-odd-pairs#pair-lab" : "/learn/odd-plus-odd-makes-even#pair-lab"}>
        {combine ? "חזרה לזוגות במגש אחד" : "לאתגר הבא · זוגות בשני מגשים"}
      </Link>
    </section>
  );
}
