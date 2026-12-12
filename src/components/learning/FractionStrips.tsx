"use client";

import { useState } from "react";
import Link from "next/link";

const sums = [[1, 2, 1, 3], [1, 4, 3, 8], [2, 5, 3, 10]];
const mixed = [[7, 3], [11, 4], [13, 5]];

function Strip({ parts, first, second = 0 }: { parts: number; first: number; second?: number }) {
  const step = 300 / parts;
  return <svg viewBox="0 0 320 46" aria-hidden="true">
    {Array.from({length:parts}, (_,i) => (
      <g key={i}>
        <rect x={10 + i*step} y="5" width={step} height="36" rx="3" stroke="#193c66"
          fill={i < first ? "#193c66" : i < first+second ? "#00776c" : "#fff"} />
        {i < first && <circle cx={10+(i+.5)*step} cy="23" r="4" fill="#fff" />}
        {i >= first && i < first+second && <path d={`M${10+(i+.5)*step-4} 29l8 -12`} stroke="white" strokeWidth="3" />}
      </g>
    ))}
  </svg>;
}

export function FractionStrips({ sum }: { sum: boolean }) {
  const [choice, setChoice] = useState(0);
  const [a,b,c,d] = sums[choice];
  const [n,k] = mixed[choice];
  const units = Math.floor(n/k);
  const rest = n%k;
  let parts = Math.max(b,d);
  while (parts%b || parts%d) parts++;
  const first = a*parts/b;
  const second = c*parts/d;
  return <section className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{sum ? "איך מחברים חלקים בגדלים שונים?" : "כמה שלמים אפשר להרכיב?"}</h2>
    <p>{sum ? "העשרה לכיתות ה׳–ו׳. שני הפסים מייצגים שלמים באותו גודל. מצאו חלוקה משותפת ובדקו כמה חלקים תופסים שני הצבעים יחד."
      : "כל פס הוא שלם אחד. ספרו את הפסים המלאים, ואז את החלקים המסומנים בפס האחרון."}</p>
    <fieldset>
      <legend>{sum ? "בחרו תרגיל" : "בחרו שבר"}</legend>
      {(sum ? sums : mixed).map(([p,q,r,s],i) => <label key={i}>
        <input type="radio" name="strip" checked={choice===i} onChange={()=>setChoice(i)} />
        <bdi dir="ltr">{sum ? `${p}/${q} + ${r}/${s}` : `${p}/${q}`}</bdi>
      </label>)}
    </fieldset>
    {sum ? <>
      <p role="status">בפס העליון מסומנים בנקודה {a} מתוך {b} חלקים ובפס התחתון בקו {c} מתוך {d} חלקים.</p>
      <Strip parts={b} first={a} /><Strip parts={d} first={0} second={c} />
    </> : <>
      <p role="status">מחלקים כל פס ל־{k} חלקים שווים. מסמנים {n} חלקים לפי הסדר, משמאל לימין.</p>
      {Array.from({length:units+1},(_,i)=><Strip key={i} parts={k} first={i<units?k:rest} />)}
    </>}
    <details key={choice}>
      <summary>{sum ? "הצגת הסכום על פס אחד" : "בדיקת המספר המעורב"}</summary>
      {sum && <Strip parts={parts} first={first} second={second} />}
      <p>{sum ? <>מחלקים את השלם ל־{parts} חלקים שווים. הנקודות תופסות {first} חלקים והקווים עוד {second}. יחד מקבלים <bdi dir="ltr">{first}/{parts} + {second}/{parts} = {first+second}/{parts}</bdi>.</>
        : <>אפשר להרכיב {units} שלמים. נשארו {rest} חלקים מתוך {k} בפס האחרון. בדיקה בחלקים בודדים — <bdi dir="ltr">{units} × {k} + {rest} = {n}</bdi>.</>}</p>
    </details>
    <p>{sum ? <Link href="/learn/mixed-number-improper-fraction">מה עושים כשהסכום גדול משלם?</Link>
      : <Link href="/learn/add-fractions-unlike-denominators">להעמקה בכיתות ה׳–ו׳ — חיבור שברים עם מכנים שונים</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${sum ? 36 : 30}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
