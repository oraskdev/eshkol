"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import art from "./compare-rectangles.module.css";

const lessons = {
  area: ["שטח שונה באותו היקף", "grade-three-mosaic-area", "border"],
  border: ["אותו שטח בסרט קצר יותר", "grade-three-ribbon-perimeter", "side"],
  side: ["מגלים את הרוחב החסר", "grade-three-missing-side", "area"],
} as const;
type Mode = keyof typeof lessons;

// Each pair keeps either the outside length or the number of unit squares fixed.
const pairs = {
  area: [[5,1,4,2], [4,3,6,1], [6,2,4,4], [5,4,7,2], [8,2,6,4], [5,5,7,3]],
  border: [[6,2,4,3], [3,3,9,1], [8,3,6,4], [4,4,8,2], [6,1,3,2], [5,4,10,2]],
  side: [[5,2,4,3], [4,4,6,2], [7,3,6,4], [6,3,8,1], [6,5,7,4], [8,4,7,5]],
} as const;

function Mosaic({label, width, height, hidden, border}: {
  label: string; width: number; height: number; hidden: boolean; border: boolean;
}) {
  return <div className={art.panel}>
    <strong>{label}</strong>
    <div className={art.frame} aria-hidden="true">
      <div dir="ltr" className={border ? art.ribbon : art.tiles}
        style={{width: width * 10 + "%", gridTemplateColumns: "repeat("+width+",1fr)"}}>
        {Array.from({ length: width * height }, (_, i) => <i key={i} />)}
      </div>
    </div>
    <span>אורך {width} ס״מ · רוחב {hidden ? "?" : height} ס״מ</span>
  </div>;
}

export function CompareRectangles({mode}: {mode: Mode}) {
  const [round, setRound] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [heading,,next] = lessons[mode];
  const [a,b,c,d] = pairs[mode][round];
  const area = mode === "area", side = mode === "side";
  const perimeter = 2*(a+b);
  const first = area ? a*b : perimeter;
  const second = area ? c*d : 2*(c+d);
  const answer = side ? d : Math.abs(first-second);
  const solved = answer === choice;
  const unit = area ? "משבצות" : "ס״מ";
  const prompt = area ? "הסרט סביב כל מלבן באורך "+perimeter+" ס״מ. בכמה משבצות שונה השטח של שני המלבנים?"
    : side ? "לשני המלבנים היקף של "+perimeter+" ס״מ כל אחד. מה הרוחב של מלבן ב בס״מ?"
    : "כל מלבן מכיל "+a*b+" משבצות. בכמה ס״מ שונה אורך הסרט שמקיף אותם?";
  const hint = area ? "כפלו בכל מלבן את מספר השורות במספר המשבצות בשורה. מצאו את ההפרש."
    : side ? "חצי היקף הוא אורך ועוד רוחב. מה נשאר אם נחסיר ממנו את האורך של מלבן ב?"
    : "עברו על כל ארבע הצלעות של כל מלבן. השוו את שני הסכומים.";
  const equation = (x:number,y:number) => area ? x+" × "+y : "2 × ("+x+" + "+y+")";
  const choices = [answer-1, answer, answer+1, answer+2];
  const offset = (round + a + d) % 4;
  function start(i: number) {
    setRound(i);
    setChoice(null);
    title.current?.focus({preventScroll:true});
  }
  return <section className={styles.lab} id="compare-rectangles" dir="rtl" lang="he" aria-labelledby="rectangle-title">
    <h2 id="rectangle-title" tabIndex={-1} ref={title}>{heading}</h2>
    <p>משימה {round+1} מתוך 6 · אורך צלע של משבצת הוא ס״מ אחד.</p>
    <div className={art.boards}>
      <Mosaic label="מלבן א" width={a} height={b} hidden={false} border={!area} />
      <Mosaic label="מלבן ב" width={c} height={d} hidden={side && !solved} border={!area} />
    </div>
    <p id="rectangle-question">{prompt}</p>
    <div className={styles.row} role="group" aria-labelledby="rectangle-question">
      {choices.map((_,i) => {
        const n = choices[(i+offset)%4];
        return <button type="button" key={n} aria-pressed={choice===n} disabled={solved && n!==answer} onClick={()=>setChoice(n)}>{n}</button>;
      })}
    </div>
    <div role="status" aria-atomic="true" className={styles.feedback}>
      {solved ? side ? <p>נכון! חצי ההיקף הוא {a+b} ס״מ. הרוחב הוא <bdi dir="ltr">{a+b} − {c} = {d}</bdi> ס״מ.</p>
        : <p>נכון! במלבן א <bdi dir="ltr">{equation(a,b)} = {first}</bdi> ובמלבן ב <bdi dir="ltr">{equation(c,d)} = {second}</bdi>. ההפרש הוא {answer} {unit}.</p>
        : choice !== null && <p>ניסיתם {choice}. {hint}</p>}
    </div>
    <div className={styles.row}>
      <button type="button" disabled={!solved} onClick={()=>start((round+1)%6)}>{round===5 ? "סיבוב חדש" : "למשימה הבאה"}</button>
      <button type="button" disabled={choice===null} onClick={()=>start(round)}>ניסיון חוזר</button>
    </div>
    <Link href={"/learn/"+lessons[next][1]+"#compare-rectangles"}>{lessons[next][0]}</Link>
  </section>;
}
