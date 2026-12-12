"use client";

import Link from "next/link";
import { useState } from "react";

const counts = [2, 5, 8];
const totals = [0, 4, 11, 11, 16];

function CombinedMean({ index }: { index: number }) {
  const a = counts[index], b = 10 - a;
  const sumA = a * 12, sumB = b * 22;
  const mean = (sumA + sumB) / 10;
  return <>
    <p role="status">בקבוצה א׳ {a} תלמידים שקראו בממוצע 12 דקות. בקבוצה ב׳ {b} תלמידים שקראו בממוצע 22 דקות. כמה דקות קרא תלמיד בממוצע בשתי הקבוצות יחד?</p>
    <svg viewBox="0 0 300 52" aria-hidden="true" direction="ltr">
      {Array.from({length:10}, (_,i) =>
        <g key={i} transform={`translate(${271-30*i},3)`}>
          <rect width="28" height="46" rx="5" fill={i<a ? "#145968" : "#903e1a"}/>
          <text x="14" y="17" fontSize="15" textAnchor="middle" fill="white">{i<a ? "א" : "ב"}</text>
          <text x="14" y="37" fontSize="14" textAnchor="middle" fill="white">{i<a ? 12 : 22}</text>
        </g>)}
    </svg>
    <p>כל משבצת מייצגת תלמיד אחד עם ממוצע הקבוצה שלו. זמני הקריאה האישיים יכולים להיות שונים.</p>
    <details key={index}>
      <summary>שחזור הסכומים ובדיקת הממוצע</summary>
      <p>סך דקות הקריאה בכל קבוצה</p>
      <div>קבוצה א׳ <bdi dir="ltr">{a} × 12 = {sumA}</bdi></div>
      <div>קבוצה ב׳ <bdi dir="ltr">{b} × 22 = {sumB}</bdi></div>
      <div dir="ltr" className="group-equation">({sumA} + {sumB}) ÷ 10 = {mean}</div>
      <p>הממוצע הוא {mean} דקות. {a===b ? "רק כאן שתי הקבוצות שוות בגודלן ולכן גם הממוצע הפשוט של 12 ו־22 מתאים." : <>לקבוצה {a>b ? "א׳" : "ב׳"} יש יותר תלמידים ולכן הממוצע המשולב קרוב יותר ל־{a>b ? 12 : 22}.</>}</p>
    </details>
  </>;
}

function Interval({ index }: { index: number }) {
  const before = totals[index], after = totals[index+1];
  return <>
    <p role="status">בתחילת השעה נרשמו {before} הגשות בסך הכול ובסופה {after}. כמה עבודות חדשות הוגשו בשעה {index+1}?</p>
    <ol className="running-counts">
      {totals.slice(1).map((n,i)=><li key={i} aria-current={index===i ? "step" : undefined}>
        <span>סוף שעה {i+1}</span>
        <span className="running-track" aria-hidden="true">
          <span style={{width:(100*n/totals[totals.length-1])+"%"}}/>
        </span>
        <strong>{n}</strong>
      </li>)}
    </ol>
    <details key={index}>
      <summary>בדיקת ההפרש ומספרי ההגשות</summary>
      <div dir="ltr" className="group-equation">{after} − {before} = {after-before}</div>
      <p>{after===before ? "לא נוספו עבודות. שתי עמודות שוות מציינות שאותו מספר עבודות כבר הוגש קודם." : <>נוספו {after-before} עבודות. בסדר ההגשה, הראשונה בשעה זו היא מספר {before+1} והאחרונה היא מספר {after}.</>}</p>
    </details>
  </>;
}

export function GroupStatistics({ cumulative }: { cumulative: boolean }) {
  const [index,setIndex] = useState(0);
  return <section className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{cumulative ? "מתי הוגשה העבודה ה־11?" : "מה משתנה כשגודל הקבוצות משתנה?"}</h2>
    <p>{cumulative ? "בתחילת היום המונה היה אפס. כל עמודה כוללת גם את ההגשות הקודמות. בחרו שעה וחפשו את העבודה לפי מספרה." : "בעשרה יומני קריאה תועד זמן הקריאה ביום אחד. נסו שלוש חלוקות של הכיתה ובדקו מתי הממוצע הוא בדיוק 17 דקות."}</p>
    <fieldset>
      <legend>{cumulative ? "שעת ההגשה" : "מספר התלמידים בקבוצה א׳"}</legend>
      {(cumulative ? [1,2,3,4] : counts).map((n,i)=><label key={n}>
        <input type="radio" name="statistics-example" checked={i===index} onChange={()=>setIndex(i)}/>{n}
      </label>)}
    </fieldset>
    {cumulative ? <Interval index={index}/> : <CombinedMean index={index}/>}
    <p>{cumulative ? <Link href="/learn/population-merge">איך משחזרים סכום מממוצע?</Link> :
      <Link href="/learn/cumulative-bands">איך מוצאים כמה הצטרפו בכל שעה?</Link>}</p>
    {cumulative ? <a href="https://docs.python.org/3/library/itertools.html#itertools.accumulate">פייתון לחישוב סכומים מצטברים (באנגלית)</a> :
      <a href="https://docs.python.org/3/library/statistics.html#statistics.mean">פייתון לחישוב ממוצע חשבוני (באנגלית)</a>}
  </section>;
}
