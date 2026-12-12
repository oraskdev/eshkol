"use client";

import Link from "next/link";
import { useState } from "react";
import { additionSteps, divisionSteps } from "@/lib/learning/binary-steps";

const sums = [[7, 1], [5, 7], [15, 9]];
const values = [18, 25, 32];
const binary = (x: number) => x.toString(2);

export function BinarySteps({ add }: { add: boolean }) {
  const [choice, choose] = useState(0);
  const [step, move] = useState(0);
  const [left, right] = sums[choice], value = values[choice];
  const columns = additionSteps(left, right), divisions = divisionSteps(value);
  const count = add ? columns.length : divisions.length;
  const a = columns[step], d = divisions[step];
  const digits = add ? a.digits : d.digits;
  const decimal = add ? left + right : value;
  const done = step === count - 1;
  return <section className="resource-preview measure-lab binary-lab" lang="he" dir="rtl">
    <h2>{add ? "לאן עובר הנשא בחיבור בינארי?" : "איך הופכים שאריות למספר בינארי?"}</h2>
    <p>{add ? "בחרו תרגיל בבסיס שתיים. התחילו מימין ושערו מתי תידרש עמודה נוספת." :
      "בחרו מספר עשרוני. לפני כל חילוק נסו לנבא אם תישאר שארית לפי הזוגיות של המספר."}</p>
    <fieldset>
      <legend>{add ? "חיבור בבסיס שתיים" : "מספר להמרה"}</legend>
      {values.map((n,i)=><label key={i}>
        <input type="radio" name="binary-task" checked={i===choice} onChange={()=>{ choose(i); move(0); }}/>
        <bdi dir="ltr">{add ? sums[i].map(binary).join(" + ") : n}</bdi>
      </label>)}
    </fieldset>
    <div role="status" aria-atomic="true">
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
      {done && <p>בדיקה בעשרוני לפי משקלי הספרות <bdi dir="ltr">{[...digits].map((bit,i)=>Number(bit)*2**(digits.length-1-i)).filter(Boolean).join(" + ")} = {decimal}</bdi></p>}
    </div>
    <div className="binary-controls">
      <button type="button" disabled={!step} onClick={()=>move(step-1)}>שלב קודם</button>
      <button type="button" onClick={()=>move(done ? 0 : step+1)}>{done ? "מהתחלה" : "שלב הבא"}</button>
    </div>
    <p>{add ? <Link href="/learn/decimal-to-binary">איך ממירים מספר עשרוני לבינארי?</Link> :
      <Link href="/learn/binary-add-carry">איך מחברים מספרים בינאריים?</Link>}</p>
    <a href={"https://docs.python.org/3/library/functions.html#"+(add ? "bin" : "divmod")}>
      {add ? "בדיקת סכום בעזרת ייצוג בינארי בפייתון (באנגלית)" : "חישוב מנה ושארית בפייתון (באנגלית)"}
    </a>
  </section>;
}
