"use client";

import { useState } from "react";
import Link from "next/link";

const packing = [[17,5], [20,5], [21,5]];
const division = [[638,4], [824,8], [905,6]];
const places = ["מאות","עשרות","יחידות"];

function Boxes({ n, d }: { n: number; d: number }) {
  const boxes = Math.ceil(n/d);
  return <svg viewBox={`0 0 300 ${boxes*32}`} style={{width:"100%",maxWidth:360}} aria-hidden="true">
    {Array.from({length:boxes},(_,i)=><g key={i} transform={`translate(0 ${32*i})`}>
      <rect x="3" y="1" width="294" height="29" rx="7" fill="#eef6fc" stroke="#315a72"/>
      {Array.from({length:d},(_,j)=>i*d+j<n ?
        <circle key={j} cx={270-60*j} cy="15" r="9" fill="#075d61"/> :
        <rect key={j} x={261-60*j} y="6" width="18" height="18" stroke="#315a72" strokeDasharray="3 2" fill="none"/>)}
    </g>)}
  </svg>;
}

function Steps({ n, d }: { n: number; d: number }) {
  let carry = 0;
  const steps = Array.from(String(n), digit => {
    const current = carry*10 + Number(digit);
    carry = current % d;
    return { current, digit: Math.floor(current/d), remainder: carry };
  });
  return <table style={{width:"100%",tableLayout:"fixed",textAlign:"center"}}>
    <caption>בכל שורה מחלקים ב־{d}</caption>
    <thead><tr>{["טור","כמות לחלוקה","ספרת המנה","שארית"].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
    <tbody>{steps.map((s,i)=><tr key={i}><th scope="row">{places[i]}</th>
      <td>{s.current}</td><td><strong>{s.digit}</strong></td><td>{s.remainder}</td>
    </tr>)}</tbody>
  </table>;
}

export function DivisionLab({ long }: { long: boolean }) {
  const [choice,setChoice] = useState(0);
  const choices = long ? division : packing;
  const [n,d] = choices[choice];
  const q = Math.floor(n/d);
  const r = n%d;
  return <section className="resource-preview measure-lab" dir="rtl" lang="he">
    <h2>{long ? "איך מעבירים שארית לטור הבא?" : "כמה קופסאות מלאות וכמה צריך בסך הכול?"}</h2>
    <p>{long ? "חשבו את המנה משמאל לימין. כל מאה שנותרה הופכת לעשר עשרות, וכל קבוצה של עשר שנותרה הופכת לעשר יחידות." :
      "אורזים כדורים בקופסאות של חמישה. כל שורה היא קופסה, כל עיגול הוא כדור וכל ריבוע מקווקו הוא מקום פנוי."}</p>
    <fieldset>
      <legend>{long ? "בחרו תרגיל" : "בחרו כמות כדורים"}</legend>
      {choices.map(([value,divisor],i)=><label key={value}>
        <input type="radio" name="division-lab" checked={choice===i} onChange={()=>setChoice(i)}/>
        {long ? <bdi dir="ltr">{value} ÷ {divisor}</bdi> : <>{value} כדורים</>}
      </label>)}
    </fieldset>
    <p role="status">{long ? <>מחלקים {n} ב־{d}. האם תופיע ספרת אפס במנה?</> :
      <>יש {n} כדורים. ממלאים כל קופסה לפני שפותחים את הבאה. כמה מקומות יישארו פנויים?</>}</p>
    {!long && <Boxes n={n} d={d}/>}
    <details key={choice}>
      <summary>{long ? "הצגת שלבי החילוק והבדיקה" : "בדיקת האריזה"}</summary>
      {long && <Steps n={n} d={d}/>}
      <p>{long ? [
        "נשארו שתי מאות. מחליפים אותן בעשרים עשרות ומצרפים שלוש עשרות. מתוך 23 עשרות נשארות שלוש, ולכן מחלקים לבסוף 38 יחידות.",
        "שתי עשרות אינן מספיקות לחלוקה לשמונה. כותבים אפס בעשרות וממשיכים עם 24 יחידות. בלי האפס היינו קוראים 13 במקום 103.",
        "חמש יחידות אינן מספיקות לחלוקה לשש. כותבים אפס ביחידות ומסיימים בשארית חמש.",
      ][choice] : <>{q} קופסאות מלאות. {r ? <>את השארית אורזים בקופסה נוספת. צריך {q+1} קופסאות ונשארים {d-r} מקומות פנויים.</> :
        "אין שארית, אין מקומות פנויים ואין צורך בקופסה נוספת."}</>}</p>
      <p>בדיקה בכפל ובחיבור <bdi dir="ltr">{q} × {d} + {r} = {n}</bdi></p>
    </details>
    <p>{long ? <Link href="/learn/fair-division-remainders">איך מפרשים שארית בבעיית אריזה?</Link> :
      <Link href="/learn/long-division-with-remainder">איך מחלקים מספר גדול בחילוק ארוך?</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${long?30:29}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
