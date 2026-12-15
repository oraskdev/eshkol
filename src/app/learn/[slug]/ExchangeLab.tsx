"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import art from "./exchange-lab.module.css";

type Mode = "place" | "add" | "subtract";
type Counts = [number, number, number];
const lessons = {
  place: ["איפה כותבים אפס?", "three-digit-place-value-zero", "add"],
  add: ["מה עושים עם עשר אחדות?", "column-addition-carry-ten", "subtract"],
  subtract: ["איך פורטים דרך אפס?", "subtraction-borrow-across-zero", "place"],
} as const;

const rounds = {
  place: [[306,0], [740,0], [509,0], [820,0], [103,0], [960,0]],
  add: [[126,157], [247,185], [358,62], [169,94], [425,178], [288,315]],
  subtract: [[402,35], [701,46], [603,158], [500,72], [804,216], [900,537]],
} as const;

function digits(n: number): Counts {
  return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
}

function problem(mode: Mode, index: number) {
  const [a,b] = rounds[mode][index];
  const [h,t,u] = digits(a);
  const [bh,bt,bu] = digits(b);
  const result = mode === "subtract" ? a-b : a+b;
  const steps: {counts: Counts; text: string}[] = [];
  let hint: string;
  let choices: number[];
  if (mode === "place") {
    steps.push({counts:[h,t,u], text:"כל כרטיס מייצג מאה, עשרת או יחידה. מה המספר בלוח?"});
    hint = t === 0 ? "אין עשרות. שמרו להן מקום בין המאות לאחדות." : "אין אחדות. צריך לשמור להן מקום בצד ימין.";
    choices = [result, h*100 + u*10 + t, h*10 + t+u];
  } else if (mode === "add") {
    const tens = t+bt+1;
    steps.push({counts:[h+bh,t+bt,u+bu], text:"צירפנו את הכרטיסים של שני המספרים לפי טורים."});
    steps.push({counts:[h+bh,tens,u+bu-10], text:"אוספים עשר אחדות ומקבלים במקומן עשרת אחת."});
    if (tens >= 10) steps.push({counts:digits(result), text:"יש לפחות עשר עשרות. מחליפים עשר מהן במאה אחת."});
    hint = "העשרת החדשה מצטרפת לעשרות שכבר בלוח. ההחלפה שומרת על הסכום.";
    choices = [result, result-10, result+10];
  } else {
    steps.push({counts:[h,t,u], text:"מתחילים במספר הראשון. אין מספיק אחדות ואין עשרות לפריטה."});
    steps.push({counts:[h-1,10,u], text:"מחליפים מאה בעשר עשרות. ערך המספר נשמר."});
    steps.push({counts:[h-1,9,u+10], text:"פורטים עשרת לעשר אחדות. עכשיו אפשר לחסר מכל טור."});
    hint = "אחרי שתי הפריטות נשארות תשע עשרות, כי אחת מהן הפכה לעשר אחדות.";
    choices = [result, result+10, result+100];
  }
  const offset = [1,0,2,0,2,1][index];
  return { a,b,result,steps,hint,choices:choices.slice(offset).concat(choices.slice(0,offset)) };
}

export function ExchangeLab({mode}: {mode: Mode}) {
  const [round,setRound] = useState(0);
  const [step,setStep] = useState(0);
  const [choice,setChoice] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [heading,,next] = lessons[mode];
  const {a,b,result,steps,hint,choices} = problem(mode,round);
  const correct = choice === result;
  const counts = correct ? digits(result) : steps[step].counts;
  const last = round === rounds[mode].length-1;
  function start(i: number) {
    setRound(i);
    setStep(0);
    setChoice(null);
    title.current?.focus({preventScroll:true});
  }
  return <section className={styles.lab} id="exchange-lab" dir="rtl" lang="he" aria-labelledby="exchange-title">
    <h2 id="exchange-title" ref={title} tabIndex={-1}>{heading}</h2>
    <p>כיתה ג׳ · משימה {round+1} מתוך {rounds[mode].length}</p>
    {mode !== "place" && <strong dir="ltr" className={art.expression}>{a} {mode==="add" ? "+" : "−"} {b} = {correct ? result : "?"}</strong>}
    <div className={art.board} dir="ltr">
      {counts.map((count,i) => <div key={i} dir="rtl">
        <strong>{["מאות","עשרות","אחדות"][i]}</strong>
        <span>{count}</span>
        <div className={art.cards} aria-hidden="true">{Array.from({length:count},(_,j)=><i key={j}>{[100,10,1][i]}</i>)}</div>
      </div>)}
    </div>
    <div role="status" aria-atomic="true">
      <p className={styles.feedback}>{correct ? "נכון! בלוח מוצג עכשיו המספר " + result + ". " + hint : steps[step].text}</p>
      {choice !== null && !correct && <p>נסו שוב. {hint}</p>}
    </div>
    {mode!=="place" && !correct && <div className={styles.row}>
      <button type="button" onClick={()=>setStep(s=>s-1)} disabled={step===0}>שלב קודם</button>
      <button type="button" onClick={()=>setStep(s=>s+1)} disabled={step===steps.length-1}>הדגמת המרה</button>
    </div>}
    <div className={styles.row} role="group" aria-label="בחירת תשובה">
      {choices.map(n=><button type="button" key={n} aria-pressed={choice===n} disabled={correct && choice!==n} onClick={()=>setChoice(n)}>{n}</button>)}
    </div>
    <div className={styles.row}>
      <button type="button" disabled={!correct} onClick={()=>start(last ? 0 : round+1)}>{last ? "סיבוב חדש" : "למשימה הבאה"}</button>
      <button type="button" disabled={choice===null && step===0} onClick={()=>start(round)}>מהתחלה</button>
    </div>
    <Link href={"/learn/"+lessons[next][1]+"#exchange-lab"}>{lessons[next][0]}</Link>
  </section>;
}
