"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./fraction-check.module.css";

const sums = [[1, 2, 1, 3], [1, 4, 3, 8], [2, 5, 3, 10], [3, 4, 2, 3]];
const mixed = [[7, 3], [11, 4], [13, 5], [14, 6]];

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

function pieces(n: number) {
  return n === 1 ? "חלק אחד" : n === 2 ? "שני חלקים" : `${n} חלקים`;
}

function StripQuestion({ sum, parts, counted, target }: {
  sum: boolean;
  parts: number;
  counted: number;
  target: number;
}) {
  const [answer, setAnswer] = useState<number>();
  const options = [counted, parts, target].sort((a,b) => a-b);
  const feedback = () => {
    if (answer === undefined) return "בחרו תשובה לפי הפסים. אפשר לנסות שוב.";
    if (answer === target) {
      if (!sum) return `נכון! בפס האחרון כבר יש ${pieces(counted)}. עם עוד ${pieces(target)} יהיו בו ${parts} חלקים, בדיוק שלם אחד.`;
      return target > parts
        ? `נכון! ${parts} חלקים ממלאים פס שלם, ועוד ${target - parts} חלקים עוברים לפס הבא.`
        : `נכון! שני השברים יחד תופסים ${target} מתוך ${parts} חלקים שווים. ${parts - target === 1 ? "נותר חלק אחד ריק." : `נותרים ${pieces(parts - target)} ריקים.`}`;
    }
    if (answer === parts) return sum
      ? "זה מספר החלקים בפס מלא. בדקו אם שני השברים יחד ממלאים בדיוק פס אחד."
      : "זה מספר החלקים בפס שלם. החסירו ממנו את החלקים שכבר צבועים בפס האחרון.";
    return sum
      ? "חיברתם את המונים לפני שהחלקים היו שווים בגודלם. חלקו כל פס לאותו מספר חלקים וספרו שוב את האזור הצבוע."
      : "ספרתם את החלקים הצבועים בפס האחרון. כמה מקומות לבנים נותרו בו?";
  };
  return <div className={styles.check} role="group" aria-labelledby="strip-question">
    <strong id="strip-question">{sum
      ? <>אם מחלקים כל פס ל־{parts} חלקים שווים, כמה חלקים צבועים יש בשני הפסים יחד?</>
      : "כמה חלקים צריך להוסיף כדי למלא את הפס האחרון?"}</strong>
    <div className={styles.choices}>
      {options.map(n => <button key={n} type="button" aria-pressed={answer === n} onClick={() => setAnswer(n)}>{n}</button>)}
    </div>
    <p role="status" aria-atomic="true">{feedback()}</p>
  </div>;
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
  return <section id="fraction-strips" className="resource-preview measure-lab" lang="he" dir="rtl">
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
      <p role="status">בפס העליון יש {pieces(a)} עם נקודה מתוך {b}. בפס התחתון יש {pieces(c)} עם קו מתוך {d}.</p>
      <Strip parts={b} first={a} /><Strip parts={d} first={0} second={c} />
    </> : <>
      <p role="status">מחלקים כל פס ל־{k} חלקים שווים. מסמנים {n} חלקים לפי הסדר, משמאל לימין.</p>
      {Array.from({length:units+1},(_,i)=><Strip key={i} parts={k} first={i<units?k:rest} />)}
    </>}
    <StripQuestion key={choice} sum={sum} parts={sum ? parts : k}
      counted={sum ? a + c : rest} target={sum ? first + second : k - rest} />
    <details key={`solution-${choice}`}>
      <summary>{sum ? "הצגת הסכום בפסים" : "בדיקת המספר המעורב"}</summary>
      {sum && <>
        <Strip parts={parts} first={first} second={Math.min(second, parts-first)} />
        {first + second > parts && <Strip parts={parts} first={0} second={first + second - parts} />}
      </>}
      <p>{sum ? <>מחלקים את השלם ל־{parts} חלקים שווים. הנקודות תופסות {pieces(first)} והקווים עוד {pieces(second)}. יחד מקבלים <bdi dir="ltr" className={styles.equation}>{first}/{parts} + {second}/{parts} = {first+second}/{parts}</bdi>.{first+second > parts && <> זהו שלם אחד ועוד <bdi dir="ltr">{first+second-parts}/{parts}</bdi>.</>}</>
        : <>אפשר להרכיב {units} שלמים. בפס האחרון יש {pieces(rest)} מתוך {k}. בדיקה בחלקים בודדים — <bdi dir="ltr">{units} × {k} + {rest} = {n}</bdi>.</>}</p>
    </details>
    <p>{sum ? <Link href="/learn/mixed-number-improper-fraction#fraction-strips">מה עושים כשהסכום גדול משלם?</Link>
      : <Link href="/learn/add-fractions-unlike-denominators#fraction-strips">להעמקה בכיתות ה׳–ו׳ — חיבור שברים עם מכנים שונים</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${sum ? 36 : 30}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
