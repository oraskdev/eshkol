"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./fraction-check.module.css";

const pairs = [["0.7","0.68"], ["0.6","0.60"], ["0.09","0.9"], ["0.56","0.59"]];
const additions = [["0.24","0.18"], ["0.8","0.16"], ["0.45","0.55"], ["0.78","0.38"]];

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

// Work in whole cells so regrouping and comparisons share the exact same units.
const decimal = (cells: number) => (cells / 100).toFixed(2);

function GridCheck({ add, left, right }: { add: boolean; left: number; right: number }) {
  const [selected, choose] = useState<string>();
  const total = left + right;
  const relation = left === right ? "שווים" : left > right ? "השמאלי" : "הימני";
  const target = add ? decimal(total) : relation;
  const options = add
    ? [total - 10, total, total > 100 ? total - 100 : total + 10].sort((a,b) => a-b).map(decimal)
    : ["הימני", "שווים", "השמאלי"];
  function feedback() {
    if (!selected) return "בחרו תשובה לפי הלוחות. אפשר לנסות שוב.";
    if (!add) {
      if (left === right) return selected === target
        ? "נכון! אותו מספר משבצות מכוסה בשני הלוחות. האפס בסוף החלק העשרוני לא משנה את הכמות."
        : "ספרו את השורות המלאות בשני הלוחות. האם יש משבצות מסומנות גם מחוץ לשורות האלה?";
      if (selected === target) return `נכון! בלוח ${relation} מסומנות ${Math.abs(left-right)} משבצות יותר.`;
      if (selected === "שווים") return "עקבו אחרי המשבצת האחרונה בכל לוח. האם מגיעים לאותה נקודה?";
      return Math.floor(left/10) === Math.floor(right/10)
        ? "מספר השורות המלאות זהה. השוו רק את המשבצות הנוספות בשורה הבאה."
        : "השוו קודם את מספר השורות המלאות. כל שורה כזאת שווה לעשר משבצות.";
    }
    if (selected === target) {
      if (total === 100) return "נכון! מאה מאיות ממלאות בדיוק לוח אחד, כלומר שלם אחד.";
      if (total > 100) return `נכון! מילאתם לוח שלם ונשארו עוד ${total-100} מאיות בלוח הבא.`;
      return `נכון! ${total} מאיות הן ${Math.floor(total/10)} עשיריות ועוד ${total%10} מאיות.`;
    }
    if (selected === decimal(total-100)) return "ספרתם רק את המשבצות שנותרו. זכרו לכלול גם את הלוח המלא.";
    return selected === decimal(total-10)
      ? "חסרה שורה אחת בתוצאה. בדקו כמה קבוצות של עשר אפשר להרכיב מכל המשבצות הצבועות."
      : "נוספה שורה אחת יותר מדי. הפרידו בין השורות המלאות לבין המשבצות הבודדות וספרו שוב.";
  }
  return <div className={styles.check} role="group" aria-labelledby="decimal-question">
    <strong id="decimal-question">{add ? "מה הסכום של שני המספרים?" : "איזה מהמספרים גדול יותר, או שהם שווים?"}</strong>
    <div className={styles.choices} dir={add ? "ltr" : "rtl"}>
      {options.map(value => <button type="button" key={value} aria-pressed={selected === value}
        onClick={() => choose(value)}>{value}</button>)}
    </div>
    <p role="status" aria-atomic="true">{feedback()}</p>
  </div>;
}

export function DecimalGrids({ add }: { add: boolean }) {
  const [choice, setChoice] = useState(0);
  const options = add ? additions : pairs;
  const [a,b] = options[choice];
  const [left,right] = [a,b].map(n=>Math.round(Number(n)*100));
  const relation = left===right ? "=" : left>right ? ">" : "<";
  const total = left + right;
  return <section id="decimal-grids" className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{add ? "מתי מאיות הופכות לעשירית?" : "איזה מספר מכסה יותר משבצות?"}</h2>
    <p>שני הריבועים שווים בגודלם. כל משבצת היא מאית וכל שורה מלאה היא עשירית.
      {add ? " צרפו את המשבצות המסומנות. אם הריבוע מתמלא, המשיכו בריבוע נוסף." : " השוו את השורות המלאות ואז את המשבצות הנוספות."}</p>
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
    <GridCheck key={choice} add={add} left={left} right={right} />
    <details key={`solution-${choice}`}>
      <summary>{add ? "בדיקת הסכום בלוח מאיות" : "בדיקת ההשוואה"}</summary>
      {add && <div dir="ltr" style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:12 }}>
        <Grid cells={Math.min(total,100)} from={left}/>
        {total > 100 && <Grid cells={total-100} from={0}/>}
      </div>}
      <p>{add ? <>ביחד יש {total} מאיות. {total >= 100 && "מאה מהן ממלאות לוח שלם. "}
        {total % 100 > 0 && <>בלוח {total > 100 ? "הנוסף" : "המשותף"} יש {Math.floor((total%100)/10) === 1 ? "שורה מלאה אחת" : `${Math.floor((total%100)/10)} שורות מלאות`} ועוד {total%10} משבצות. </>}
        <bdi className={styles.equation} dir="ltr">{a} + {b} = {decimal(total)}</bdi></>
        : <>{left===right ? "השטחים שווים. הוספת אפס בסוף החלק העשרוני אינה משנה את הערך." :
          <>בריבוע {left>right ? "השמאלי" : "הימני"} מסומנות עוד {Math.abs(left-right)} מאיות.</>} <bdi dir="ltr">{a} {relation} {b}</bdi></>}</p>
    </details>
    <p>{add ? <Link href="/learn/decimal-comparison#decimal-grids">חזרה להשוואת עשיריות ומאיות</Link> :
      <Link href="/learn/decimal-place-workshop#decimal-grids">לסדנת כיתה ה׳ — חיבור בעזרת לוח מאיות</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${add ? 35 : 31}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
