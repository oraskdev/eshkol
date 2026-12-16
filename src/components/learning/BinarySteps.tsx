"use client";

import Link from "next/link";
import { useState } from "react";
import { additionSteps, divisionSteps } from "@/lib/learning/binary-steps";

const sums = [[7, 1], [5, 7], [15, 9]];
const values = [18, 25, 32];
const binary = (x: number) => x.toString(2);

const weights = [32, 16, 8, 4, 2, 1];

function Switches({ label, value, update }: {
  label: string; value: number; update: (next: number) => void;
}) {
  return <div className="bit-board" role="group" aria-label={label}>
    <strong>{label} · {value} בעשרוני</strong>
    <div dir="ltr" className="bit-row">
      {weights.map(weight => {
        const on = Boolean(value & weight);
        return <button type="button" key={weight}
          aria-label={label + ", משקל " + weight + (on ? " 1" : " 0")}
          aria-pressed={on} onClick={()=>update(value ^ weight)}>
          <span className="bit-weight">{weight}</span>{" "}<b>{on ? 1 : 0}</b>
        </button>;
      })}
    </div>
  </div>;
}

export function BinarySteps({ add }: { add: boolean }) {
  const [left, setLeft] = useState(add ? sums[0][0] : values[0]);
  const [right, setRight] = useState(sums[0][1]);
  const [step, move] = useState(0);
  const value = left;
  const columns = additionSteps(left, right), divisions = divisionSteps(value);
  const count = add ? columns.length : divisions.length;
  const a = columns[step], d = divisions[step];
  const digits = add ? a.digits : d.digits;
  const decimal = add ? left + right : value;
  const done = step === count - 1;
  return <section id="binary-lab" className="resource-preview measure-lab binary-lab" lang="he" dir="rtl">
    <h2>{add ? "לאן עובר הנשא בחיבור בינארי?" : "איך הופכים שאריות למספר בינארי?"}</h2>
    <p>{add ? "בחרו תרגיל בבסיס שתיים. התחילו מימין ושערו מתי תידרש עמודה נוספת." :
      "בחרו מספר עשרוני. לפני כל חילוק נסו לנבא אם תישאר שארית לפי הזוגיות של המספר."}</p>
    <fieldset>
      <legend>{add ? "חיבור בבסיס שתיים" : "מספר להמרה"}</legend>
      {values.map((n,i)=><label key={i}>
        <input type="radio" name="binary-task" checked={add ? left===sums[i][0] && right===sums[i][1] : left===n}
          onChange={()=>{ setLeft(add ? sums[i][0] : n); setRight(sums[i][1]); move(0); }}/>
        <bdi dir="ltr">{add ? sums[i].map(binary).join(" + ") : n}</bdi>
      </label>)}
    </fieldset>
    <p>לחצו על סיבית כדי לשנות אותה. המספר למעלה מציין את המשקל שלה. כל שינוי מחזיר לשלב הראשון.</p>
    <Switches label={add ? "מחובר ראשון" : "מספר להמרה"} value={left} update={n=>{ setLeft(n); move(0); }}/>
    {add && <Switches label="מחובר שני" value={right} update={n=>{ setRight(n); move(0); }}/>}
    <div role="status" aria-atomic="true">
      <p>{add ? "התרגיל בבסיס שתיים" : "פירוק לפי משקלים"} <bdi dir="ltr">{add
        ? binary(left) + " + " + binary(right)
        : (weights.filter(w=>w & left).join(" + ") || "0") + " = " + left}</bdi></p>
      <strong>שלב {step+1} מתוך {count}</strong>
      {add ? <>
        <p>משקל העמודה {a.place}. הנשא שנכנס הוא {a.carry}.</p>
        <div dir="ltr">{a.a} + {a.b} + {a.carry} = {a.total}</div>
        <p>הסכום בעשרוני הוא {a.total}. כותבים {a.total%2} ומעבירים {a.next} לעמודה הבאה.</p>
      </> : <>
        <p>מחלקים את {d.n} בשתיים. המנה השלמה היא {d.quotient} והשארית היא {d.remainder}.</p>
        <div dir="ltr">{d.n} = 2 × {d.quotient} + {d.remainder}</div>
        <p>{done ? "המנה אפס ולכן סיימנו." : "את המנה נחלק שוב. את השארית הבאה נוסיף משמאל."}</p>
      </>}
      <p>{done ? "התוצאה בבסיס שתיים" : "הספרות שנקבעו עד עכשיו"}</p>
      <div dir="ltr" className="binary-digits"><b>{digits[0]}</b>{digits.slice(1)}</div>
      {done && <p>בדיקה בעשרוני לפי משקלי הספרות <bdi dir="ltr">{[...digits].map((bit,i)=>Number(bit)*2**(digits.length-1-i)).filter(Boolean).join(" + ") || "0"} = {decimal}</bdi></p>}
      {done && add && decimal >= 64 && <p>הנשא האחרון יצר סיבית שביעית במשקל 64. צג של שש סיביות היה מראה רק <bdi dir="ltr">{digits.slice(1)}</bdi>, כלומר {decimal-64} בעשרוני.</p>}
    </div>
    <div className="binary-controls">
      <button type="button" disabled={!step} onClick={()=>move(step-1)}>שלב קודם</button>
      <button type="button" onClick={()=>move(done ? 0 : step+1)}>{done ? "מהתחלה" : "שלב הבא"}</button>
    </div>
    <p>{add ? "נסו להוסיף אחת ל־63. מה רואים בצג של שש סיביות, ומה הסכום המלא?" :
      "נסו לבנות את המספר 31. אילו סיביות משתנות כשעוברים ל־32?"}</p>
    <p>{add ? <Link href="/learn/decimal-to-binary#binary-lab">איך ממירים מספר עשרוני לבינארי?</Link> :
      <Link href="/learn/binary-add-carry#binary-lab">איך מחברים מספרים בינאריים?</Link>}</p>
    <a href={"https://docs.python.org/3/library/functions.html#"+(add ? "bin" : "divmod")}>
      {add ? "בדיקת סכום בעזרת ייצוג בינארי בפייתון (באנגלית)" : "חישוב מנה ושארית בפייתון (באנגלית)"}
    </a>
  </section>;
}
