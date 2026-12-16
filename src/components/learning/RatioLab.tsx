"use client";

import styles from "./RatioLab.module.css";
import Link from "next/link";
import { useState } from "react";

const supplies = [[12,18], [18,24], [12,8], [7,5]];
const frames = [[120,120], [240,80], [180,120]];

function divisor(a: number, b: number): number {
  return b === 0 ? a : divisor(b, a % b);
}

function Adjust({ title, value, min = 0, max, onChange }: {
  title: string; value: number; min?: number; max: number; onChange: (n: number) => void;
}) {
  return <div className={styles.adjust}>
    <label htmlFor="ratio-slider">{title} · {value}</label>
    <div dir="ltr">
      <button type="button" aria-label="הפחתה באחת" disabled={value === min} onClick={() => onChange(value - 1)}>−</button>
      <input id="ratio-slider" type="range" min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))}/>
      <button type="button" aria-label="הוספה באחת" disabled={value === max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  </div>;
}

function Groups({ counts: [circles, squares] }: { counts: number[] }) {
  const [count, setCount] = useState(4);
  const bags = divisor(circles, squares);
  const a = circles / bags, b = squares / bags;
  const left = circles % count, right = squares % count;
  return <>
    <p>יש {circles} עיגולים ו־{squares} ריבועים. כמה שקיות זהות לכל היותר אפשר למלא בלי שאריות?</p>
    <Adjust title="מספר השקיות" value={count} min={1} max={Math.min(circles,squares)} onChange={setCount} />
    <div className={styles.demo}>
      <div className={styles.bags} aria-hidden="true">
        {Array.from({length:count}, (_,i) => <div key={i}>
          <span>{Math.floor(circles/count)} ●</span>
          <span>{Math.floor(squares/count)} ■</span>
        </div>)}
      </div>
      <div role="status">
        בכל שקית {Math.floor(circles/count)} עיגולים ו־{Math.floor(squares/count)} ריבועים.
        <strong>{left || right
          ? `מחוץ לשקיות נשארו ${left} עיגולים ו־${right} ריבועים. נסו מספר אחר שמחלק את שתי הכמויות.`
          : count === bags ? "נכון! זו החלוקה למספר השקיות הגדול ביותר בלי שארית." : "אין שארית. האם אפשר לחלק כל שקית לשקיות קטנות יותר?"}</strong>
      </div>
    </div>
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
  return <>
    <fieldset>
      <legend>אופן ההצגה</legend>
      {[false,true].map(mode=><label key={String(mode)}>
        <input type="radio" name="fit-mode" checked={mode===cover} onChange={()=>setCover(mode)}/>
        {mode ? "מילוי המסגרת" : "כל התמונה"}
      </label>)}
    </fieldset>
    <Landscape key={[w,h,cover].join("-")} w={w} h={h} cover={cover}/>
  </>;
}

function Landscape({ w,h,cover }: { w:number; h:number; cover:boolean }) {
  const scale = (cover ? Math.max : Math.min)(w/150, h/100);
  const width = Math.round(150*scale), height = Math.round(100*scale);
  const vertical = width === w;
  const total = Math.abs(vertical ? height-h : width-w);
  const [offset, setOffset] = useState(total / 2);
  const shift = cover ? -offset : offset;
  const start = vertical ? "למעלה" : "משמאל";
  const end = vertical ? "למטה" : "מימין";
  const action = cover ? "חיתוך" : "שוליים";
  return <>
    <svg viewBox="0 0 264 144" aria-hidden="true">
      <g transform={`translate(${(264-w)/2} ${(144-h)/2})`}>
        <rect width={w} height={h} fill="#e2e6ed"/>
        <svg width={w} height={h} overflow="hidden">
          <g transform={`translate(${vertical ? 0 : shift} ${vertical ? shift : 0}) scale(${scale})`}>
          <rect width="150" height="100" fill="#bdecf7"/>
          <circle cx="125" cy="22" r="13" fill="#fcaf22"/>
          <path d="M0 71L38 17L95 90H0Z" fill="#267975"/>
          <path d="M18 91L91 29L150 74V100H18Z" fill="#174961"/>
          <path d="M0 77Q42 65 85 83T150 76V100H0Z" fill="#54aa91"/>
          </g>
        </svg>
        <rect width={w} height={h} fill="none" stroke="#172f4a" strokeWidth="2"/>
      </g>
    </svg>
    {total > 0 && <Adjust title={`${action} ${start} בפיקסלים`} value={offset} max={total} onChange={setOffset} />}
    <div className={styles.demo} role="status">
      <bdi dir="ltr">{width} × {height}</bdi> פיקסלים אחרי ההתאמה.
      <strong>{total ? `${action} · ${start} ${offset} פיקסלים, ${end} ${total-offset} פיקסלים.` : "התמונה מתאימה בדיוק. אין חיתוך או שוליים."}</strong>
    </div>
    <details key={[w,h,cover].join("-")}>
      <summary>חישוב הגודל והשוליים</summary>
      <p>מקדם הרוחב הוא {w/150} ומקדם הגובה הוא {h/100}. בוחרים את {cover ? "הגדול" : "הקטן"} מביניהם ומכפילים בו את שני הממדים.</p>
      <p>{total ? <>ההפרש בין {vertical ? "גובה התמונה לגובה המסגרת" : "רוחב התמונה לרוחב המסגרת"} הוא {total} פיקסלים. במרכוז מחלקים אותו לשניים ומקבלים {total/2} בכל צד. כשמזיזים את התמונה הסכום נשמר.</> : "שני המקדמים שווים ולכן אין צורך בחיתוך או בשוליים."}</p>
    </details>
  </>;
}

export function RatioLab({ image }: { image: boolean }) {
  const [choice, setChoice] = useState(0);
  const options = image ? frames : supplies;
  return <section id="ratio-lab" className="resource-preview measure-lab ratio-lab" lang="he" dir="rtl">
    <h2>{image ? "מה קורה לנוף כשמשנים את המסגרת?" : "כמה שקיות אפשר להכין?"}</h2>
    <p>{image ? "רוחב התמונה המקורית 150 פיקסלים וגובהה 100. עברו למילוי המסגרת והזיזו את התמונה. האם אפשר להחזיר את השמש כולה בלי לשנות את גודל התמונה?" : "כל השקיות צריכות לקבל אותו הרכב של צורות. בחרו מלאי ונסו לחלק אותו לפני פתיחת הפתרון."}</p>
    <fieldset>
      <legend>{image ? "רוחב × גובה בפיקסלים" : "מספר העיגולים ואחריו מספר הריבועים"}</legend>
      {options.map(([a,b],i)=><label key={i}>
        <input type="radio" name="ratio-example" checked={choice===i} onChange={()=>setChoice(i)}/>
        <bdi dir="ltr">{a}{image ? " × " : " : "}{b}</bdi>
      </label>)}
    </fieldset>
    {image ? <Frame size={options[choice]} /> : <Groups key={choice} counts={options[choice]}/>}
    <p>{image ? <Link href="/learn/reduced-ratio#ratio-lab">איך מצמצמים יחס בין שני מספרים?</Link> : <Link href="/learn/aspect-fit#ratio-lab">איך יחס קבוע שומר על צורת התמונה?</Link>}</p>
    {image ? <a href="https://www.w3.org/TR/css-images-3/#the-object-fit">תקן W3C להתאמת תמונה למסגרת (באנגלית)</a> :
      <a href="https://docs.python.org/3/library/math.html#math.gcd">תיעוד פייתון לחישוב המחלק המשותף המרבי (באנגלית)</a>}
  </section>;
}
