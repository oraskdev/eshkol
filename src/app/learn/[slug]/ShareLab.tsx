"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import art from "./share-lab.module.css";

const lessons = {
  parts: ["איזה חלק צבוע?", "half-quarter-equal-pieces", "share"],
  share: ["מחלקים אבנים לקערות", "fair-share", "compare"],
  compare: ["באיזה פס צבוע יותר?", "unit-fractions-bigger-denominator", "parts"],
} as const;

const parts = [[2,1], [4,1], [4,3], [8,2], [6,3], [8,3]];
const compare = [[2,4], [6,3], [4,4], [5,2], [4,8], [6,6]];
const share = [[6,2], [7,2], [12,3], [14,3], [15,4], [16,4]];

function Bar({ pieces, shaded }: { pieces: number; shaded: number }) {
  return <div className={art.bar}>
    {Array.from({length: pieces}, (_, j) => <i key={j} className={j < shaded ? art.ink : undefined} />)}
  </div>;
}

function Stones({ count }: { count: number }) {
  return <span className={art.bowl}>{Array.from({length: count}, (_, j) => <i key={j} />)}</span>;
}

export function ShareLab({ mode }: {mode: keyof typeof lessons}) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  function reset() {
    setPick(null);
    first.current?.focus();
  }
  const [title, , next] = lessons[mode];
  const rounds = {parts, compare, share}[mode];
  const [a,b] = rounds[index];
  const each = Math.floor(a/b);
  const left = a%b;
  const remainder = index % 2 === 1;
  const amount = remainder ? left : each;
  const question = mode === "parts" ? {
    prompt: "בפס יש " + a + " חלקים שווים. צבענו " + b + " מהם. איזה חלק מהפס צבוע?",
    options: ["חצי", "רבע", "אף אחד מהם"],
    answer: b*2 === a ? 0 : b*4 === a ? 1 : 2,
    hint: "בדקו כמה חלקים כאלה מכסים חצי פס, וכמה מכסים רבע.",
    why: "מספר החלקים בחצי פס הוא " + a/2 + (a%4 === 0 ? " וברבע פס הוא " + a/4 : "") + ". צבענו " + b + ".",
  } : mode === "compare" ? {
    prompt: "שני הפסים שווים באורכם. צבענו חלק אחד בכל פס. בעליון " + a + " חלקים שווים ובתחתון " + b + ". איפה החלק הצבוע ארוך יותר?",
    options: ["בעליון", "בתחתון", "שניהם שווים"],
    answer: a === b ? 2 : a < b ? 0 : 1,
    hint: "התחילו בצד ימין ובדקו עד איפה מגיעים הפסים האלכסוניים.",
    why: a === b ? "שני הפסים חולקו לאותו מספר חלקים שווים, לכן גם החלקים הצבועים שווים." :
      "כשמחלקים אותו אורך לפחות חלקים שווים, כל חלק ארוך יותר. כאן הפס " + (a < b ? "העליון" : "התחתון") + " חולק לפחות חלקים.",
  } : {
    prompt: "יש " + a + " אבנים ו־" + b + " קערות. מחלקים כמה שאפשר בשווה, אבן אחת לכל קערה בכל סיבוב. " +
      (remainder ? "כמה אבנים נשארות בחוץ?" : "כמה אבנים בכל קערה?"),
    options: [amount, amount+1, amount > 0 ? amount-1 : 2].map(String),
    answer: 0,
    hint: "ספרו רק סיבובים שמספיקים לכל הקערות. מה שלא מספיק לסיבוב מלא נשאר בחוץ.",
    why: "מספר הסיבובים הוא " + each + ". בכל קערה יש " + each + " אבנים. מספר האבנים בחוץ הוא " + left + ".",
  };
  const correct = pick === question.answer;
  return (
    <section id="share-lab" className={styles.lab} lang="he" dir="rtl" aria-labelledby="share-title">
      <h2 id="share-title">{title}</h2>
      <strong>משימה {index + 1} מתוך {rounds.length}</strong>
      <p id="share-question" aria-live="polite">{question.prompt}</p>
      <div aria-hidden="true" className={art.picture}>
        {mode === "parts" ? <Bar pieces={a} shaded={b} /> : mode === "compare" ?
          <><Bar pieces={a} shaded={1} /><Bar pieces={b} shaded={1} /></> :
          !correct ? <Stones count={a} /> : <>
            {Array.from({length:b}, (_,j) => <Stones key={j} count={each} />)}
            {left > 0 && <div className={art.outside}>בחוץ<Stones count={left} /></div>}
          </>}
      </div>
      <div role="group" aria-labelledby="share-question" className={styles.row}>
        {question.options.map((_, i) => {
          const j = mode === "share" ? (i + index + 1) % 3 : i;
          return <button key={i} ref={i === 0 ? first : null} type="button" aria-pressed={pick === j}
            onClick={() => setPick(j)}>{question.options[j]}</button>;
        })}
      </div>
      <div role="status" className={styles.feedback}>
        {correct ? "נכון! " + question.why : pick === null ? "בחרו תשובה כדי לבדוק." : "נסו שוב. " + question.hint}
      </div>
      <div className={styles.row}>
        <button type="button" disabled={!correct} onClick={() => {
          setIndex((index + 1) % rounds.length);
          reset();
        }}>{index === rounds.length - 1 ? "לשחק שוב" : "למשימה הבאה"}</button>
        <button type="button" disabled={pick === null} onClick={reset}>ניקוי הבחירה</button>
      </div>
      <Link href={"/learn/" + lessons[next][1] + "#share-lab"}>{lessons[next][0]}</Link>
    </section>
  );
}
