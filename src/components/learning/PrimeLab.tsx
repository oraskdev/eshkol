"use client";

import { useState } from "react";
import Link from "next/link";

const grid = Array.from({length: 50}, (_, i) => i + 1);
const stages = [2, 3, 5, 7];
const trees = [
  [[2, 2], [7]],
  [[3, 3], [5]],
  [[2, 2, 2], [3, 3]],
];
const product = (values: number[]) => values.reduce((a,b) => a*b, 1);
const roots = trees.map(([left,right]) => product(left)*product(right));

function SieveSteps({ stage }: { stage: number }) {
  const divisors = stages.slice(0, stage+1);
  const remains = grid.filter(n => n > 1 && !divisors.some(d => n > d && n%d === 0));
  return <>
    <div dir="ltr" aria-hidden="true" style={{display:"grid",gridTemplateColumns:"repeat(10,minmax(0,1fr))",gap:2,textAlign:"center"}}>
      {grid.map(n => remains.includes(n)
        ? <strong key={n} style={{background:"#d2f4e9", color:"#124b49", borderRadius:4}}>{n}</strong>
        : <s key={n} style={{color:"#5a6171",background:"#f5f6f9"}}>{n}</s>)}
    </div>
    <p role="status">אחרי סינון לפי {stages[stage]} נשארו {remains.length} מספרים. האם כולם ראשוניים?</p>
    <details key={stage}>
      <summary>בדיקת המספרים שנותרו</summary>
      <p>{[
        "עדיין לא. תשע אינו זוגי אבל הוא מכפלה של שלוש בשלוש.",
        "עדיין לא. עשרים וחמש אינו מתחלק בשתיים או בשלוש, אבל חמש כפול חמש נותן אותו.",
        "עדיין לא. נסו לחלק את 49 בשבע. זה המספר הפריק האחרון שנשאר בלוח.",
        "כן. אם שני הגורמים גדולים משבע, המכפלה היא לפחות 64. לכן לכל מספר פריק עד חמישים היה גורם ראשוני קטן או שווה לשבע.",
      ][stage]}</p>
      <p>נשארו בלוח <bdi dir="ltr">{remains.join(", ")}</bdi></p>
    </details>
  </>;
}

function FactorSteps({ choice }: { choice: number }) {
  const branches = trees[choice];
  return <>
    <p role="status">פיצלנו את {roots[choice]} לשני ענפים. איזה ענף צריך להמשיך לפרק?</p>
    <div dir="ltr" style={{textAlign:"center",fontWeight:700}}>
      <bdi>{roots[choice]} = {branches.map(product).join(" × ")}</bdi>
    </div>
    <details key={choice}>
      <summary>פתיחת הענפים ובדיקת המכפלה</summary>
      <div dir="ltr" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        {branches.map(factors=><div key={product(factors)} style={{background:"#d2f4e9",color:"#124b49",textAlign:"center",borderRadius:8,padding:8}}>
          <strong>{product(factors)}</strong>
          {factors.length===1 ? <div dir="rtl">ראשוני</div> : <div>↓<br/>{factors.join(" × ")}</div>}
        </div>)}
      </div>
      <p>{branches.filter(factors=>factors.length===1).map(factors=>
        <span key={product(factors)}>{product(factors)} כבר ראשוני ולכן אין מפצלים אותו. </span>
      )}{branches.filter(factors=>factors.length>1).map(factors=>
        <span key={product(factors)}>מפרקים את {product(factors)} ל־{factors.length} גורמים ראשוניים. </span>
      )}סופרים גם גורמים שחוזרים יותר מפעם אחת.</p>
      <p>בדיקת העלים <bdi dir="ltr">{branches.flat().join(" × ")} = {roots[choice]}</bdi></p>
    </details>
  </>;
}

export function PrimeLab({ sieve }: { sieve: boolean }) {
  const [choice,setChoice] = useState(0);
  return <section className="resource-preview measure-lab" dir="rtl" lang="he">
    <h2>{sieve ? "מה נשאר בנפה בכל שלב?" : "איפה מסתיים כל ענף בעץ?"}</h2>
    <p>{sieve ? "מוציאים את 1. בכל שלב משאירים את הראשוני הנבחר ומוחקים בקו את כפולותיו הגדולות ממנו. המחיקות משלבים קודמים נשמרות." :
      "מפרקים כל מספר פריק למכפלה של שני גורמים גדולים מאחד. עוצרים רק כאשר כל עלה הוא מספר ראשוני."}</p>
    <fieldset>
      <legend>{sieve ? "סינון עד לגורם" : "בחרו מספר לפירוק"}</legend>
      {(sieve ? stages : roots).map((n,i)=><label key={n}>
        <input type="radio" name="prime-lab" checked={i===choice} onChange={()=>setChoice(i)}/>
        {n}
      </label>)}
    </fieldset>
    {sieve ? <SieveSteps stage={choice}/> : <FactorSteps choice={choice}/>}
    <p>{sieve ? <Link href="/learn/prime-factor-tree">כיצד מפרקים מספר שנמחק בנפה?</Link> :
      <Link href="/learn/sieve-primes-to-fifty">איך מזהים את הראשוניים בלוח עד חמישים?</Link>}</p>
    <a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=29">יעד הלמידה בגורמים ובראשוניים (באנגלית)</a>
  </section>;
}
