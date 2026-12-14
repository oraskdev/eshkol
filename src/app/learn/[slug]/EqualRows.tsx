"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./equal-rows.module.css";

// a + b is the target. For doubles, adjust c + c by one or zero.
// For missing addends, complete c + □. Both strips share a fixed scale.
const neighbours = [[3,4,3], [5,4,5], [6,6,6], [8,7,7], [9,10,10], [9,8,8]];
const missing = [[3,5,6], [7,2,4], [4,6,10], [8,5,5], [6,6,9], [9,7,6]];

function Strip({ first, total }: { first: number; total: number }) {
  return (
    <div className={styles.strip} dir="ltr" aria-hidden="true">
      {Array.from({length:20}, (_, i) =>
        <span key={i} className={i >= total ? styles.empty : i < first ? styles.round : styles.square} />
      )}
    </div>
  );
}

export function EqualRows({ doubles }: { doubles: boolean }) {
  const rounds = doubles ? neighbours : missing;
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const firstButton = useRef<HTMLButtonElement>(null);
  const [a,b,c] = rounds[index];
  const target = a+b;
  const base = doubles ? c+c : c;
  const actual = base + (choice ?? 0);
  const correct = choice !== null && actual === target;
  const choices = doubles ? [-1,0,1] : Array.from({length:11}, (_, i) => i);
  const expression = doubles
    ? `${c} + ${c}${choice === -1 ? " − 1" : choice === 1 ? " + 1" : ""}`
    : `${c} + ${choice ?? "?"}`;
  return (
    <section id="equal-rows" className={styles.board} lang="he" dir="rtl" aria-labelledby="rows-title">
      <h2 id="rows-title">{doubles ? "אֶחָד יוֹתֵר אוֹ אֶחָד פָּחוֹת?" : "מָה חָסֵר בַּשּׁוּרָה?"}</h2>
      <p>{doubles
        ? "בשורה השנייה חיברנו מספר לעצמו. מה צריך לשנות כדי לקבל את הסכום שבשורה הראשונה?"
        : "בחרו כמה צורות להוסיף לשורה השנייה כדי שבשתי השורות יהיה אותו מספר צורות."}</p>
      <div className={styles.panel}>
        <strong>סיבוב {index+1} מתוך {rounds.length}</strong>
        <p>שורה ראשונה · <bdi dir="ltr">{a} + {b} = {target}</bdi></p>
        <Strip first={a} total={target} />
        <p>שורה שנייה · <bdi dir="ltr">{expression}{choice !== null || doubles ? " = " + actual : ""}</bdi></p>
        <Strip first={c} total={actual} />
      </div>
      <div className={styles.choices} role="group" aria-label={doubles ? "שינוי הסכום" : "המספר החסר"} dir={doubles ? "rtl" : "ltr"}>
        {choices.map((n,i) => <button key={n} type="button" ref={i===0 ? firstButton : null}
          aria-pressed={choice===n} onClick={()=>setChoice(n)}>
          {doubles ? ["אחד פחות","בלי שינוי","אחד יותר"][i] : n}
        </button>)}
      </div>
      <p role="status" aria-atomic="true" className={styles.feedback}>
        {choice === null ? <>סיבוב {index+1}. השוו בין {target} צורות למעלה ובין {base} למטה.</>
          : correct ? <>שווה! <bdi dir="ltr">{a} + {b} = {expression} = {target}</bdi></>
          : <>למעלה {target}, למטה {actual}. {actual < target ? "צריך להגדיל את הסכום למטה." : "צריך להקטין את הסכום למטה."}</>}
      </p>
      <div className={styles.actions}>
        <button type="button" disabled={!correct} onClick={()=>{
          setIndex((index+1)%rounds.length);
          setChoice(null);
          firstButton.current?.focus();
        }}>{index===rounds.length-1 ? "לסיבוב הראשון" : "לסיבוב הבא"}</button>
        <button type="button" disabled={choice===null} onClick={()=>{setChoice(null); firstButton.current?.focus();}}>ניסיון מחדש</button>
      </div>
      <p><a href="#measurement-practice">לתרגול עם רמזים</a> · {doubles
        ? <Link href="/learn/equals-sign-both-sides#equal-rows">השלמת שוויון</Link>
        : <Link href="/learn/near-doubles-add-one#equal-rows">חיבור מספרים סמוכים</Link>}</p>
    </section>
  );
}
