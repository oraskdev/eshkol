"use client";

import { useState } from "react";
import { available, checkBasket, prices } from "@/lib/learning/fair-budget";
import { revealControl } from "@/components/learning/reveal-control";
import styles from "./fair-budget.module.css";

const groups = [
  { size: 9, explanation: "שלושה מארזים של 3 נותנים 9 כרטיסים ב־21 שקלים. נשאר שקל אחד, ואחרי החזרת הפיקדון יהיו 13 שקלים פנויים." },
  { size: 10, explanation: "שני מארזים של 5 נותנים 10 כרטיסים ב־22 שקלים בדיוק. שלושה מארזים של 3 ועוד כרטיס בודד עולים 24 שקלים, אף שמקבלים אותה כמות." },
  { size: 11, explanation: "אין סל מתאים. שני מארזים של 5 עולים 22 שקלים ומספיקים רק לעשרה. עם מארז אחד של 5 נשארים 11 שקלים ואפשר להוסיף לכל היותר 4 כרטיסים. בלי מארזי 5 אפשר לקנות לכל היותר 9 כרטיסים." },
];

export function FairBudget() {
  const [group, setGroup] = useState(groups[1]);
  const [quantities, setQuantities] = useState([0, 0, 0]);
  const [show, setShow] = useState(false);
  const { cost, tickets, remaining, enough, affordable } = checkBasket(group.size, quantities);
  return <section className={styles.lab} id="fair-budget" aria-labelledby="fair-title" onFocus={revealControl}>
    <h2 id="fair-title">דוכן הכרטיסים</h2>
    <p>לכל משתתף דרוש כרטיס אחד. בקופה נותרו {available} שקלים לקנייה. נסו להרכיב סל לעשרה משתתפים, ואז בדקו מה יקרה אם יצטרף עוד חבר.</p>
    <fieldset>
      <legend>כמה משתתפים יגיעו?</legend>
      <div className={styles.group}>
        {groups.map(g => <button type="button" key={g.size} aria-pressed={group === g}
          onClick={() => { setGroup(g); setShow(false); }}>{g.size} משתתפים</button>)}
      </div>
    </fieldset>
    <p>שינוי מספר המשתתפים משאיר את הסל שבחרתם. אפשר לקנות גם כרטיסים עודפים.</p>
    {prices.map(({label, size, price}, i) =>
      <div className={styles.row} key={size}>
        <div><strong>{label}</strong><br/>{price} שקלים</div>
        <div className={styles.stepper} dir="ltr">
          {[-1, 0, 1].map(step => step === 0
            ? <b key={step}>{quantities[i]}</b>
            : <button type="button" key={step} aria-label={(step < 0 ? "הפחתת " : "הוספת ") + label}
                aria-disabled={step < 0 ? quantities[i] === 0 : quantities[i] === Math.ceil(11 / size)}
                onClick={e => {
                  if (e.currentTarget.getAttribute("aria-disabled") === "true") return;
                  setQuantities(old => old.map((n, j) => i === j ? n + step : n));
                  setShow(false);
                }}>{step < 0 ? "−" : "+"}</button>)}
        </div>
      </div>)}
    <div role="status" aria-atomic="true" className={styles.result}>
      <strong>כרטיסים בסל – {tickets} · מחיר בשקלים – {cost}</strong>
      <p>{enough ? "יש כרטיס לכל משתתף." : <>מספר הכרטיסים החסרים הוא {group.size - tickets}.</>}{" "}
        {affordable ? <>יתרה בשקלים – {remaining}.</> : <>חריגה בשקלים – {Math.abs(remaining)}.</>}</p>
      {affordable && enough && <p>הסל מתאים! לאחר החזרת הפיקדון יהיו {remaining + 12} שקלים פנויים.</p>}
    </div>
    <div className={styles.group}>
      <button type="button" aria-expanded={show} aria-controls="fair-hint" onClick={() => setShow(!show)}>{show ? "הסתרת ההסבר" : "אפשר לעמוד בתקציב?"}</button>
      <button type="button" onClick={() => {setQuantities([0, 0, 0]); setShow(false);}}>ריקון הסל</button>
    </div>
    <p id="fair-hint" hidden={!show}>{group.explanation}</p>
  </section>;
}
