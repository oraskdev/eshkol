"use client";

import Link from "next/link";
import { useState } from "react";

const supplies = [[12,18], [18,24], [12,8], [7,5]];
const frames = [[120,120], [240,80], [180,120]];

function divisor(a: number, b: number): number {
  return b === 0 ? a : divisor(b, a % b);
}

function Groups({ counts: [circles, squares] }: { counts: number[] }) {
  const bags = divisor(circles, squares);
  const a = circles / bags, b = squares / bags;
  return <>
    <p role="status">יש {circles} עיגולים ו־{squares} ריבועים. כמה שקיות זהות לכל היותר אפשר למלא בלי שאריות? מה יהיה בכל אחת?</p>
    <details key={circles + "-" + squares}>
      <summary>בדיקת החלוקה והיחס</summary>
      <p>המחלק המשותף הגדול ביותר הוא {bags}. {bags === 1 ? "אפשר למלא רק שקית אחת." : "זהו מספר השקיות המרבי."} בכל שקית {a} עיגולים ו־{b} ריבועים.</p>
      <svg viewBox={`0 0 300 ${bags*26}`} aria-hidden="true">
        {Array.from({length: bags}, (_,i) => <g key={i} transform={`translate(0 ${26*i})`}>
          <rect x="3" y="1" width="294" height="24" rx="6" fill="#e4f4f1"/>
          {Array.from({length:a},(_,k)=><circle key={k} cx={18+k*20} cy="13" r="7" fill="#145968"/>)}
          {Array.from({length:b},(_,k)=><rect key={k} x={162+k*20} y="6" width="14" height="14" fill="#a84521"/>)}
        </g>)}
      </svg>
      <p>כל שורה מייצגת שקית. היחס בין עיגולים לריבועים הוא <bdi dir="ltr">{a}:{b}</bdi>. בדקו בכפל</p>
      <div dir="ltr">{a} × {bags} = {circles}<br/>{b} × {bags} = {squares}</div>
    </details>
  </>;
}

function Frame({ size: [w,h] }: { size: number[] }) {
  const [cover, setCover] = useState(false);
  const scale = (cover ? Math.max : Math.min)(w/150, h/100);
  const width = Math.round(150*scale), height = Math.round(100*scale);
  const vertical = width === w;
  const edge = Math.abs(vertical ? height-h : width-w)/2;
  return <>
    <fieldset>
      <legend>אופן ההצגה</legend>
      {[false,true].map(mode=><label key={String(mode)}>
        <input type="radio" name="fit-mode" checked={mode===cover} onChange={()=>setCover(mode)}/>
        {mode ? "מילוי המסגרת" : "כל התמונה"}
      </label>)}
    </fieldset>
    <svg viewBox="0 0 264 144" aria-hidden="true">
      <g transform={`translate(${(264-w)/2} ${(144-h)/2})`}>
        <rect width={w} height={h} fill="#e2e6ed"/>
        <svg width={w} height={h} viewBox="0 0 150 100" overflow="hidden" preserveAspectRatio={cover ? "xMidYMid slice" : "xMidYMid meet"}>
          <rect width="150" height="100" fill="#bdecf7"/>
          <circle cx="125" cy="22" r="13" fill="#fcaf22"/>
          <path d="M0 71L38 17L95 90H0Z" fill="#267975"/>
          <path d="M18 91L91 29L150 74V100H18Z" fill="#174961"/>
          <path d="M0 77Q42 65 85 83T150 76V100H0Z" fill="#54aa91"/>
        </svg>
        <rect width={w} height={h} fill="none" stroke="#172f4a" strokeWidth="2"/>
      </g>
    </svg>
    <p role="status">מסגרת ברוחב {w} ובגובה {h}. {cover ? "המסגרת מלאה. איזה חלק מהנוף נחתך?" : "התמונה שלמה. איפה נותרו שוליים אפורים?"} בדקו גם אם יש התאמה מדויקת.</p>
    <details key={[w,h,cover].join("-")}>
      <summary>חישוב הגודל והשוליים</summary>
      <p>מקדם הרוחב הוא {w/150} ומקדם הגובה הוא {h/100}. בוחרים את {cover ? "הגדול" : "הקטן"} מביניהם ומכפילים בו את שני הממדים.</p>
      <p>גודל התמונה אחרי שינוי קנה המידה הוא <bdi dir="ltr">{width} × {height}</bdi> פיקסלים. {edge === 0 ? "אין חיתוך או שוליים." : <>בכל אחד משני הצדדים {vertical ? "(למעלה ולמטה)" : "(מימין ומשמאל)"} {cover ? "נחתכת" : "נשארת"} רצועה של {edge} פיקסלים.</>}</p>
    </details>
  </>;
}

export function RatioLab({ image }: { image: boolean }) {
  const [choice, setChoice] = useState(0);
  const options = image ? frames : supplies;
  return <section className="resource-preview measure-lab ratio-lab" lang="he" dir="rtl">
    <h2>{image ? "מה קורה לנוף כשמשנים את המסגרת?" : "כמה שקיות אפשר להכין?"}</h2>
    <p>{image ? "רוחב התמונה המקורית 150 פיקסלים וגובהה 100. התמונה ממורכזת. החליפו בין המצבים ועקבו אחרי השמש ופסגת ההר." : "בכל השקיות צריך להיות אותו מספר של עיגולים ואותו מספר של ריבועים. בחרו מלאי ונסו לחלק אותו לפני פתיחת הפתרון."}</p>
    <fieldset>
      <legend>{image ? "רוחב × גובה בפיקסלים" : "מספר העיגולים ואחריו מספר הריבועים"}</legend>
      {options.map(([a,b],i)=><label key={i}>
        <input type="radio" name="ratio-example" checked={choice===i} onChange={()=>setChoice(i)}/>
        <bdi dir="ltr">{a}{image ? " × " : " : "}{b}</bdi>
      </label>)}
    </fieldset>
    {image ? <Frame size={options[choice]} /> : <Groups counts={options[choice]}/>}
    <p>{image ? <Link href="/learn/reduced-ratio">איך מצמצמים יחס בין שני מספרים?</Link> : <Link href="/learn/aspect-fit">איך יחס קבוע שומר על צורת התמונה?</Link>}</p>
    {image ? <a href="https://www.w3.org/TR/css-images-3/#the-object-fit">תקן W3C להתאמת תמונה למסגרת (באנגלית)</a> :
      <a href="https://docs.python.org/3/library/math.html#math.gcd">תיעוד פייתון לחישוב המחלק המשותף המרבי (באנגלית)</a>}
  </section>;
}
