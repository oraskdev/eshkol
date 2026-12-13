"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./PercentLab.module.css";
import price from "./PriceLab.module.css";

function Comparison({ label, value, max }: {label:string;value:number;max:number}) {
  return <div className={price.row}>
    <span>{label} · {value} ₪</span>
    <div aria-hidden="true"><i style={{width:100*value/max+"%"}} /></div>
  </div>;
}

export function PriceLab({ unit }: { unit:boolean }) {
  const initial=unit ? 18 : 90;
  const [amount,setAmount]=useState(initial);
  const [changed,setChanged]=useState(false);
  // Compare whole packages at equal weight, without rounding a unit rate.
  const grams=changed ? 1000 : 750;
  const weight=changed ? 1000 : 1500;
  const a=weight/500*12;
  const b=weight/grams*amount;
  // Each selectable sale price is a multiple of 3. Both rates give whole shekels.
  const kept=changed ? 60 : 75;
  const original=amount*100/kept;
  const max=unit ? (changed ? 24 : 48) : 250;
  return <section id="price-lab" lang="he" dir="rtl" className={styles.lab} aria-labelledby="price-title">
    <h2 id="price-title">{unit ? "איזו אריזה משתלמת לאותו משקל?" : "מה מסתתר מאחורי מחיר המבצע?"}</h2>
    <p>{unit
      ? <>אריזת אורז א שוקלת 500 גרם ועולה 12 ₪. אריזה ב שוקלת {grams} גרם. שנו את המחיר שלה עד שמחיר האורז יהיה שווה בשתי האפשרויות עבור {weight} גרם.</>
      : <>מחיר התיק ירד ב־{100-kept} אחוזים. שנו את מחיר המבצע עד שתגלו מה ישלם מי שקונה תיק שמחירו המקורי 160 ₪.</>}</p>
    <label htmlFor="price-range">{unit ? "מחיר אריזה ב" : "מחיר המבצע"} · {amount} ₪</label>
    <input id="price-range" type="range" dir="ltr" min={unit?12:60} max={unit?24:150}
      value={amount} step={unit?1:3} aria-valuetext={amount+" שקלים"} onChange={e=>setAmount(e.currentTarget.valueAsNumber)} />
    <Comparison label={unit ? "אריזות א במשקל כולל של "+weight+" גרם" : "לפני ההנחה"} value={unit?a:original} max={max} />
    <Comparison label={unit ? "אותו משקל באריזה ב או בכמה אריזות ב" : "אחרי ההנחה"} value={unit?b:amount} max={max} />
    <output htmlFor="price-range">
      {unit ? <>
        <span>עלות א <bdi dir="ltr">{weight/500} × 12 = {a}</bdi></span>
        <strong>עלות ב <bdi dir="ltr">{weight/grams} × {amount} = {b}</bdi></strong>
        <span>{a===b ? "המחיר ליחידת משקל שווה." : "בבחירת אריזה "+(a<b?"א":"ב")+" חוסכים "+Math.abs(a-b)+" ₪ במשקל הזה."}</span>
        <span>כדי להשוות את העלות לכל 100 גרם, חלקו כל סכום ב־{weight/100}.</span>
      </> : <>
        <span>מחיר המבצע הוא {kept}% מהמחיר המקורי.</span>
        <strong>מחיר מקורי <bdi dir="ltr">{amount} × 100 ÷ {kept} = {original}</bdi></strong>
        <span>בדיקה <bdi dir="ltr">{original} − {original-amount} = {amount}</bdi></span>
        <span>{original===160 ? "מצאתם את מחיר המבצע המתאים." : original>160 ? "נסו מחיר מבצע נמוך יותר." : "נסו מחיר מבצע גבוה יותר."}</span>
      </>}
    </output>
    <div className={styles.actions}>
      <button type="button" aria-pressed={changed} onClick={()=>setChanged(!changed)}>
        {unit ? (changed?"חזרה ל־750 גרם":"הגדלת אריזה ב לקילוגרם") : (changed?"חזרה להנחה של 25%":"הגדלת ההנחה ל־40%")}
      </button>
      <button type="button" onClick={()=>{setAmount(initial);setChanged(false);}}>איפוס</button>
    </div>
    <Link href={unit?"/learn/reverse-percentage-original-price":"/learn/unit-price-best-buy"}>
      {unit?"לחישוב המחיר לפני הנחה":"להשוואת מחירים לפי משקל"}
    </Link>
  </section>;
}
