"use client";

import { useState } from "react";
import Link from "next/link";

const pairs = [["0.7","0.68"], ["0.6","0.60"], ["0.09","0.9"]];
const additions = [["0.24","0.18"], ["0.8","0.16"], ["0.45","0.55"]];

function Grid({ cells, from = 100 }: { cells: number; from?: number }) {
  return <svg viewBox="0 0 120 120" aria-hidden="true" style={{maxWidth:180}}>
    {Array.from({length:100}, (_,i) => {
      const x=1+12*(i%10), y=1+12*Math.floor(i/10);
      return <g key={i}>
        <rect x={x} y={y} width="10" height="10" rx="1" stroke="#193c66" strokeWidth=".7"
          fill={i>=cells ? "#fff" : i<from ? "#193c66" : "#00776c"} />
        {i<cells && (i<from ? <circle cx={x+5} cy={y+5} r="1.3" fill="white"/>
          : <path d={`M${x+3} ${y+8}l4 -6`} stroke="white" strokeWidth="1.5"/>)}
      </g>;
    })}
  </svg>;
}

export function DecimalGrids({ add }: { add: boolean }) {
  const [choice, setChoice] = useState(0);
  const options = add ? additions : pairs;
  const [a,b] = options[choice];
  const [left,right] = [a,b].map(n=>Math.round(Number(n)*100));
  const relation = left===right ? "=" : left>right ? ">" : "<";
  return <section className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{add ? "מתי מאיות הופכות לעשירית?" : "איזה מספר מכסה יותר משבצות?"}</h2>
    <p>שני הריבועים שווים בגודלם. כל משבצת היא מאית וכל שורה מלאה היא עשירית.
      {add ? " נסו לצרף את כל המשבצות המסומנות לריבוע אחד." : " השוו את השורות המלאות ואז את המשבצות הנוספות."}</p>
    <fieldset>
      <legend>{add ? "בחרו תרגיל" : "בחרו זוג מספרים"}</legend>
      {options.map(([p,q],i)=><label key={i}>
        <input type="radio" name="decimal-grid" checked={i===choice} onChange={()=>setChoice(i)}/>
        <bdi dir="ltr">{p}{add ? " + " : " , "}{q}</bdi>
      </label>)}
    </fieldset>
    <div dir="ltr" style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12,textAlign:"center"}}>
      <div><b>{a}</b><Grid cells={left}/></div>
      <div><b>{b}</b><Grid cells={right} from={0}/></div>
    </div>
    <p role="status">בריבוע השמאלי {left} מאיות מסומנות בנקודה. בימני {right} מאיות מסומנות בקו.</p>
    <details key={choice}>
      <summary>{add ? "בדיקת הסכום בריבוע אחד" : "בדיקת ההשוואה"}</summary>
      {add && <Grid cells={left+right} from={left}/>}
      <p>{add ? <>ביחד יש {left+right} מאיות. מתקבלות {Math.floor((left+right)/10)} שורות מלאות ועוד {(left+right)%10} משבצות. <bdi dir="ltr">{a} + {b} = {((left+right)/100).toFixed(2)}</bdi></>
        : <>{left===right ? "השטחים שווים. הוספת אפס בסוף החלק העשרוני אינה משנה את הערך." :
          <>בריבוע {left>right ? "השמאלי" : "הימני"} מסומנות עוד {Math.abs(left-right)} מאיות.</>} <bdi dir="ltr">{a} {relation} {b}</bdi></>}</p>
    </details>
    <p>{add ? <Link href="/learn/decimal-comparison">חזרה להשוואת עשיריות ומאיות</Link> :
      <Link href="/learn/decimal-place-workshop">לסדנת כיתה ה׳ — חיבור בעזרת לוח מאיות</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${add ? 35 : 31}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
