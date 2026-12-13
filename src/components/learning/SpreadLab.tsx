"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./PercentLab.module.css";

function observations(center: number, distance: number) {
  return [center-distance, center-distance, center+distance, center+distance];
}

export function SpreadLab({ compare }: { compare: boolean }) {
  const initial = compare ? 14 : 2;
  const [value, setValue] = useState(initial);
  const distance = compare ? 2 : value;
  const a = observations(10, distance);
  const b = observations(value, 2);
  const groups = compare ? [a, b] : [a];
  const shared = [...new Set(a.filter(x => b.includes(x)))];

  return <section id="spread-lab" className={styles.lab} aria-labelledby="spread-title">
    <h2 id="spread-title">{compare ? "האם יש זמני המתנה משותפים?" : "מה קורה כשהזמנים מתרחקים מהמרכז?"}</h2>
    <p>{compare
      ? "כל נקודה מייצגת המתנה אחת. בשתי התחנות המרחק הממוצע מהמרכז הוא שתי דקות. הזיזו את הממוצע של תחנה ב ובדקו אם הנקודות מסתדרות זו מעל זו."
      : "ארבעה זמני המתנה מסומנים בנקודות. הזיזו שני זמנים לכל צד במידה שווה. נסו לרכז את כל הנקודות בעשר דקות ואז להרחיק אותן."}</p>
    <label htmlFor="spread-value">{compare ? "ממוצע תחנה ב בדקות" : "מרחק מכל צד בדקות"} · {value}</label>
    <input type="range" dir="ltr" id="spread-value" min={compare ? 10 : 0} max={compare ? 20 : 8}
      step={compare ? 2 : 1} value={value} onChange={e=>setValue(e.target.valueAsNumber)} />
    <svg viewBox={compare ? "0 0 324 143" : "0 0 324 95"} width="100%" style={{maxWidth:600,display:"block",marginInline:"auto"}} aria-hidden="true">
      {groups.map((group,i)=><g key={i} transform={`translate(0,${i*54})`} fill={i===0 ? "#00625c" : "#953819"}>
        {compare && <text x="312" y="48" fontWeight="bold" textAnchor="middle">{i ? "ב" : "א"}</text>}
        {group.map((n,j)=><circle key={j} cx={15+n*12} cy={48-12*group.slice(0,j).filter(x=>x===n).length} r="5"/>)}
        <path d="M15 56H303" stroke="#143456"/>
        {Array.from({length:13},(_,j)=><path key={j} d={`M${15+j*24} 56v5`} stroke="#143456"/>)}
      </g>)}
      {Array.from({length:13},(_,j)=><text key={j} x={15+j*24} y={compare ? 132 : 78} fontSize="13" textAnchor="middle" fill="#143456">{j*2}</text>)}
    </svg>
    <output aria-live="polite" aria-atomic="true" htmlFor="spread-value">
      <span>תחנה א · <bdi dir="ltr">{a.join(", ")}</bdi> דקות · ממוצע 10</span>
      {compare ? <>
        <span>תחנה ב · <bdi dir="ltr">{b.join(", ")}</bdi> דקות · ממוצע {value}</span>
        <strong>פער ביחידות פיזור <bdi dir="ltr">({value} − 10) ÷ 2 = {(value-10)/2}</bdi></strong>
        <span>{shared.length ? "זמנים משותפים בדקות · "+shared.join(", ") : "אין זמן זהה בשני המדגמים."}</span>
      </> : <>
        <span>סכום המרחקים בדקות · {4*distance}</span>
        <strong>סטייה מוחלטת ממוצעת בדקות <bdi dir="ltr">{4*distance} ÷ 4 = {distance}</bdi></strong>
      </>}
    </output>
    <div className={styles.actions}>
      <button type="button" onClick={()=>setValue(compare ? 10 : 0)}>{compare ? "אותו מרכז" : "כל הזמנים שווים"}</button>
      <button type="button" onClick={()=>setValue(compare ? 18 : 6)}>{compare ? "מרכזים רחוקים" : "פיזור רחב"}</button>
      <button type="button" onClick={()=>setValue(initial)}>איפוס</button>
    </div>
    <p><Link prefetch={false} href="/tools/mean-absolute-deviation-four">בדקו ארבעה זמנים משלכם במחשבון הסטייה הממוצעת</Link></p>
  </section>;
}
