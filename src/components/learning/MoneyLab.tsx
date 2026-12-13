"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./PercentLab.module.css";
import money from "./MoneyLab.module.css";

export function MoneyLab({ saving }: { saving: boolean }) {
  const initial = saving ? 12 : 24;
  const [amount, setAmount] = useState(initial);
  const [changed, setChanged] = useState(false);
  const target = changed ? 108 : 90;
  const weeks = Math.ceil((target - 18) / amount);
  const required = changed ? 52 : 40;
  const left = 80 - required - amount;
  const slots = saving ? [18, 6 * amount] : [required, amount];
  const limit = saving ? target : 80;
  const capacity = saving ? 144 : 112;
  return (
    <section id="money-lab" lang="he" dir="rtl" className={styles.lab} aria-labelledby="money-title">
      <h2 id="money-title">{saving ? "האם נגיע ליעד בשישה שבועות?" : "מה אפשר לבחור אחרי הוצאות החובה?"}</h2>
      <p>{saving
        ? "בקופה כבר יש 18 שקלים. ערכת ציור עולה "+target+" שקלים. חוסכים בסוף כל שבוע. נסו להגיע למחיר המדויק בסוף השבוע השישי."
        : "ליום פעילות יש 80 שקלים. הנסיעה וחומרי העבודה עולים יחד "+required+" שקלים. בחרו כמה להוציא על קישוטים כך שיישארו לפחות 10 שקלים למקרה הצורך."}</p>
      <label htmlFor="money-range">{saving ? "חיסכון שבועי" : "הוצאה על קישוטים"} · {amount} שקלים</label>
      <input type="range" id="money-range" dir="ltr" min={saving ? 6 : 0}
        max={saving ? 21 : 60} step={saving ? 1 : 2} value={amount}
        aria-valuetext={amount+" שקלים"} onChange={e => setAmount(e.currentTarget.valueAsNumber)} />
      <div className={money.scale} aria-hidden="true" dir="ltr">
        <span style={{width: 100*slots[0]/capacity+"%"}} />
        <span style={{width: 100*slots[1]/capacity+"%"}} />
        <i style={{left: 100*limit/capacity+"%"}} />
      </div>
      <p className={money.key}>החלק המלא · {saving ? "סכום התחלתי" : "חובה"} {slots[0]} · הפסים · {saving ? "שש הפקדות" : "קישוטים"} {slots[1]} · הקו · {saving ? "מחיר" : "תקציב"} {limit}</p>
      <output htmlFor="money-range" aria-live="polite" aria-atomic="true">
        {saving ? <>
          <strong>בסוף שישה שבועות <bdi dir="ltr">18 + 6 × {amount} = {18+6*amount}</bdi></strong>
          <span>{18+6*amount === target ? "בדיוק הסכום הדרוש!" : 18+6*amount < target ? "חסרים עוד "+(target-18-6*amount)+" שקלים." : "אחרי הקנייה יישארו "+(18+6*amount-target)+" שקלים."}</span>
          <span>אפשר לקנות לראשונה בסוף שבוע {weeks}. שבוע קודם יהיו בקופה {18+(weeks-1)*amount} שקלים בלבד.</span>
        </> : <>
          <strong>יתרה <bdi dir="ltr">80 − {required} − {amount} = {left}</bdi></strong>
          <span>{left < 0 ? "חריגה של "+(-left)+" שקלים מהתקציב." : left < 10 ? "הכסף מספיק לקנייה, אך לא נשארו 10 שקלים בצד." : "הקנייה אפשרית ונשאר הסכום הדרוש בצד."}</span>
          <span>{left < 10 ? "כדי לעמוד ביעד הפחיתו לפחות "+(10-left)+" שקלים מהקישוטים." : "אפשר להוציא עד "+(70-required)+" שקלים על קישוטים."}</span>
        </>}
      </output>
      <div className={styles.actions}>
        <button type="button" aria-pressed={changed} onClick={()=>setChanged(!changed)}>
          {changed ? "חזרה למחיר המקורי" : saving ? "הערכה התייקרה ב־18 שקלים" : "הנסיעה התייקרה ב־12 שקלים"}
        </button>
        <button type="button" onClick={()=>{setAmount(initial);setChanged(false);}}>איפוס</button>
      </div>
      <Link href={saving ? "/learn/needs-versus-wants" : "/learn/pocket-money-savings-goal"}>
        {saving ? "לתרגול בחירת הוצאות לפי סדר עדיפויות" : "לתכנון חיסכון שבועי למטרה"}
      </Link>
    </section>
  );
}
