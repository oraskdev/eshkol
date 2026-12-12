"use client";

import { useState } from "react";
import Link from "next/link";

const rounds = [[344,10], [750,100], [946,100]];
const powers = [10,100,1000];
const digits = ["מאות","עשרות","יחידות","עשיריות","מאיות","אלפיות"];

function Places({value}: {value: number}) {
  // Value is in thousandths, so all six columns are exact.
  const cells = String(value).padStart(6,"0");
  return <div dir="ltr" style={{display:"grid",gridTemplateColumns:"repeat(6,minmax(0,1fr))",textAlign:"center",gap:2}}>
    {digits.map((name,i)=><div key={name} style={{background:i<3?"#e6f2ff":"#d5f4ee",color:"#12365d",borderInlineEnd:i===2?"2px solid #12365d":"none"}}>
      <div style={{fontSize:"clamp(0.64rem, 3.2vw, 0.84rem)",paddingBlock:5}}>{name}</div>
      <strong style={{display:"block",fontSize:"1.25rem"}}>{cells[i]}</strong>
    </div>)}
  </div>;
}

export function PlaceValueLab({round}: {round: boolean}) {
  const [choice,setChoice] = useState(0);
  const [n,step] = rounds[choice];
  const low = Math.floor(n/step)*step;
  const high = low+step;
  const nearest = n-low < high-n ? low : high;
  const scale = powers[choice];
  const product = 306*scale;
  return <section className="resource-preview measure-lab" dir="rtl" lang="he">
    <h2>{round ? "לאיזה קצה המספר קרוב יותר?" : "לאן עוברות הספרות בכפל?"}</h2>
    <p>{round ? "בחרו מספר. השוו בין שני המרחקים על הציר. אם הם שווים, מעגלים למעלה." :
      "העשרה לכיתות ה׳–ו׳. מתחילים בשלוש עשיריות ושש אלפיות. הקו הכהה מפריד בין היחידות לעשיריות. עקבו אחרי הספרה שלוש."}</p>
    <fieldset>
      <legend>{round ? "בחרו מספר לעיגול" : "בחרו מכפלה"}</legend>
      {rounds.map(([value,unit],i)=><label key={value}>
        <input type="radio" name="place-value" checked={choice===i} onChange={()=>setChoice(i)}/>
        {round ? <>{value} {unit===10?"לעשרות":"למאות"}</> : <bdi dir="ltr">0.306 × {powers[i]}</bdi>}
      </label>)}
    </fieldset>
    {round ? <>
      <svg viewBox="0 0 320 96" aria-hidden="true" direction="ltr">
        <path d="M24 50H296" stroke="#163b62" strokeWidth={3}/>
        {Array.from({length:11},(_,i)=><path key={i} d={`M${24+i*27.2} 43v14`} stroke="#163b62" strokeWidth="2"/>)}
        <g fill="#163b62" fontSize="18" textAnchor="middle">
          <text x="24" y="82">{low}</text><text x="296" y="82">{high}</text>
          <text x={24+272*(n-low)/step} y="25" fontWeight="bold">{n}</text>
        </g>
        <circle cx={24+272*(n-low)/step} cy="50" r="8" fill="#007564" stroke="white" strokeWidth="2"/>
      </svg>
      <p role="status">המרחק מ־{n} עד {low} הוא {n-low}. המרחק עד {high} הוא {high-n}.</p>
    </> : <>
      <Places value={306}/>
      <p role="status">בכפל ב־{scale} כל ספרה עוברת {["מקום אחד","שני מקומות","שלושה מקומות"][choice]} שמאלה.</p>
    </>}
    <details key={choice}>
      <summary>{round ? "בדיקת העיגול" : "הצגת הטבלה אחרי הכפל"}</summary>
      {!round && <Places value={product}/>}
      <p>{round ? <>מעגלים ל־{nearest}. {high-n===n-low ? "זהו מקרה של שוויון ולכן בוחרים בקצה הגבוה." : "זה הקצה הקרוב יותר למספר המקורי."}</> :
        <>הספרה שלוש עברה לטור ה{digits[2-choice]}. <bdi dir="ltr">0.306 × {scale} = {product/1000}</bdi></>}</p>
    </details>
    <p>{round ? <Link href="/learn/decimal-times-ten-hundred-thousand">להעמקה בכיתות ה׳–ו׳ — כפל בעשר, במאה ובאלף</Link>
      : <Link href="/learn/rounding-estimate-sum">לעיגול מספרים שלמים ובדיקת אומדנים</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${round?29:35}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
