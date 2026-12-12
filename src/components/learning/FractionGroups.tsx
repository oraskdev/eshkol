"use client";

import Link from "next/link";
import { useState } from "react";

// Each column holds one equal share. In the inverse task the other columns are hidden.
const sets = [[2, 3, 5], [3, 4, 4], [3, 5, 6]];
const wholes = [[1, 2, 7], [1, 4, 5], [1, 6, 3]];

export function FractionGroups({ inverse }: { inverse: boolean }) {
  const [choice, setChoice] = useState(0);
  const [reveal, setReveal] = useState(false);
  const options = inverse ? wholes : sets;
  const [take, groups, size] = options[choice];
  const total = groups * size;
  const width = 300 / groups;
  return <section className="resource-preview measure-lab" lang="he" dir="rtl">
    <h2>{inverse ? "כמה אסימונים מסתתרים בשלם?" : "איזה חלק מהאוסף נבחר?"}</h2>
    <p>{inverse ? "בכל עמודה יש אותו מספר אסימונים. השתמשו בעמודה הגלויה כדי לחשב כמה יש בכולן יחד."
      : "כל עמודה היא קבוצה שווה. ספרו כמה אסימונים יש בעמודות המסומנות בכוכב וכמה נשארו מחוץ להן."}</p>
    <fieldset>
      <legend>{inverse ? "החלק הגלוי" : "החלק שנבחר"}</legend>
      {options.map(([n,d],i) => <label key={d}>
        <input type="radio" name="group-share" checked={i===choice}
          onChange={() => { setChoice(i); setReveal(false); }} />
        <bdi dir="ltr">{n}/{d}</bdi>
      </label>)}
    </fieldset>
    <p role="status">{inverse
      ? <>בעמודה אחת מתוך {groups} יש {size} אסימונים. כמה אסימונים יש בשלם?</>
      : <>מחלקים {total} אסימונים ל־{groups} קבוצות שוות. בוחרים {take} קבוצות.</>}</p>
    <svg viewBox={`0 0 320 ${size*20+48}`} aria-hidden="true">
      {Array.from({length: groups}, (_,i) => {
        const selected = i < take;
        const hidden = inverse && !selected && !reveal;
        return <g key={i} transform={`translate(${310-(i+.5)*width} 28)`}>
          <rect x={4-width/2} width={width-8} rx="9" height={size*20+8}
            fill={selected ? "#dbf6ed" : "#f1f5fa"} stroke={selected ? "#00695c" : "#64748b"} strokeWidth="2" />
          {selected && <text y="-6" textAnchor="middle" fontSize="21" fill="#00695c">★</text>}
          {hidden ? <text y={size*10+12} textAnchor="middle" fontWeight="bold" fontSize="24" fill="#193c66">?</text>
            : Array.from({length:size},(_,j) => <circle key={j} cy={14+20*j} r="7" fill={selected ? "#00695c" : "#193c66"} />)}
        </g>;
      })}
    </svg>
    <details key={choice} onToggle={event => setReveal(event.currentTarget.open)}>
      <summary>{inverse ? "חשיפת העמודות ובדיקת השלם" : "בדיקת הבחירה והשארית"}</summary>
      <p>{inverse
        ? <>יש {groups} קבוצות של {size} אסימונים, ובסך הכול {total} אסימונים. אם נחלק {total} ל־{groups} קבוצות שוות נקבל שוב {size} בכל קבוצה.</>
        : <>מחלקים {total} ב־{groups} ומקבלים {size} בכל קבוצה. בחרנו {take} קבוצות, כלומר {take*size} אסימונים. נותרו {total-take*size} אסימונים.</>}</p>
    </details>
    <p>{inverse
      ? <Link href="/learn/fraction-of-a-set-counters">איך מוצאים כמה חלקים מתוך כמות ידועה?</Link>
      : <Link href="/learn/whole-from-unit-fraction">איך מגלים את השלם כשידוע רק חלק אחד?</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${inverse ? 24 : 30}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
