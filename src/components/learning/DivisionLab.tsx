"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./fraction-check.module.css";

const packing = [[17,5], [20,5], [21,5], [24,5]];
const division = [[638,4], [824,8], [905,6], [952,8]];
const places = ["מאות","עשרות","יחידות"];

function Boxes({ n, d }: { n: number; d: number }) {
  const boxes = Math.ceil(n/d);
  return <svg viewBox={`0 0 300 ${boxes*32}`} style={{width:"100%",maxWidth:360}} aria-hidden="true">
    {Array.from({length:boxes},(_,i)=><g key={i} transform={`translate(0 ${32*i})`}>
      <rect x="3" y="1" width="294" height="29" rx="7" fill="#eef6fc" stroke="#315a72"/>
      {Array.from({length:d},(_,j)=>i*d+j<n ?
        <circle key={j} cx={270-60*j} cy="15" r="9" fill="#075d61"/> :
        <rect key={j} x={261-60*j} y="6" width="18" height="18" stroke="#315a72" strokeDasharray="3 2" fill="none"/>)}
    </g>)}
  </svg>;
}

function Steps({ n, d }: { n: number; d: number }) {
  let carry = 0;
  const steps = Array.from(String(n), digit => {
    const current = carry*10 + Number(digit);
    carry = current % d;
    return { current, digit: Math.floor(current/d), remainder: carry };
  });
  return <table style={{width:"100%",tableLayout:"fixed",textAlign:"center"}}>
    <caption>בכל שורה מחלקים ב־{d}</caption>
    <thead><tr>{["טור","כמות לחלוקה","ספרת המנה","שארית"].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
    <tbody>{steps.map((s,i)=><tr key={i}><th scope="row">{places[i]}</th>
      <td>{s.current}</td><td><strong>{s.digit}</strong></td><td>{s.remainder}</td>
    </tr>)}</tbody>
  </table>;
}

type Challenge = {
  question: string;
  correct: number;
  options: [number, number, number];
  hints: Record<number, string>;
};

const cases: Challenge[] = [
  { question: "כמה קופסאות צריך כדי לארוז את כל הכדורים?", correct: 4, options: [3, 4, 2],
    hints: { 3: "שלוש קופסאות מכילות רק 15 כדורים. איפה נשים את השניים שנותרו?", 2: "שני כדורים נשארו אחרי שמילאנו את הקופסאות הראשונות. ספרו גם את הקופסאות שכבר התמלאו." } },
  { question: "כמה מקומות יישארו פנויים אם נשתמש בכמה שפחות קופסאות?", correct: 0, options: [0, 4, 5],
    hints: { 4: "יש ארבע קופסאות מלאות. חפשו מקום מקווקו באחת מהן.", 5: "חמישה מקומות פנויים פירושם קופסה ריקה. האם צריך לפתוח אותה?" } },
  { question: "כמה קופסאות מלאות אפשר למסור אם שולחים רק חבילות של חמישה?", correct: 4, options: [5, 1, 4],
    hints: { 5: "הקופסה האחרונה אינה מלאה. הפעם היא נשארת במחסן.", 1: "כדור אחד נותר בחוץ. ספרו את השורות שבהן חמישה כדורים." } },
  { question: "כמה כדורים צריך להוסיף כדי למלא את הקופסה האחרונה?", correct: 1, options: [4, 1, 5],
    hints: { 4: "כבר יש ארבעה כדורים בקופסה האחרונה. כמה חסרים עד חמישה?", 5: "חמישה כדורים ימלאו קופסה ריקה. האחרונה כבר מלאה בחלקה." } },
];

const columns: Challenge[] = [
  { question: "אחרי חילוק המאות, כמה עשרות צריך לחלק?", correct: 23, options: [3, 5, 23],
    hints: { 3: "נותרו גם שתי מאות. המירו אותן לעשרות.", 5: "אי אפשר לחבר שתי מאות ושלוש עשרות כאילו הן מאותו סוג. כמה עשרות יש במאה?" } },
  { question: "איזו ספרה נכתוב בטור העשרות של המנה?", correct: 0, options: [0, 2, 3],
    hints: { 2: "שתיים הן העשרות שמחלקים בין שמונה. האם כל קבוצה מקבלת עשרת שלמה?", 3: "הספרה שלוש מתקבלת מחילוק 24 יחידות. קודם צריך להחליט מה כותבים בעשרות." } },
  { question: "אחרי חלוקת העשרות, כמה יחידות יישארו בסוף התרגיל?", correct: 5, options: [0, 5, 6],
    hints: { 0: "אפס הוא מספר היחידות שמקבלת כל קבוצה. בדקו כמה יחידות לא חולקו.", 6: "שארית בגודל המחלק מספיקה לעוד קבוצה. השארית חייבת להיות קטנה משש." } },
  { question: "כמה יחידות נוכל לחלק אחרי המרת העשרות שנותרו?", correct: 72, options: [72, 2, 9],
    hints: { 2: "אחרי חלוקת 15 עשרות בין שמונה נותרו גם עשרות להמרה.", 9: "שבע עשרות ועוד שתי יחידות אינן תשע יחידות. המירו כל עשרת לעשר יחידות." } },
];

function Check({ task }: { task: Challenge }) {
  const [answer, setAnswer] = useState<number>();
  return <div className={styles.check} role="group" aria-labelledby="division-question">
    <strong id="division-question">{task.question}</strong>
    <div className={styles.choices}>
      {task.options.map(value => <button type="button" key={value} aria-pressed={answer === value}
        onClick={() => setAnswer(value)}>{value}</button>)}
    </div>
    <p role="status" aria-atomic="true">{answer === undefined ? "בחרו תשובה כדי לבדוק את הדרך שלכם." :
      answer === task.correct ? "נכון! פתחו את ההסבר ובדקו גם בעזרת כפל." : task.hints[answer]}</p>
  </div>;
}

export function DivisionLab({ long }: { long: boolean }) {
  const [choice,setChoice] = useState(0);
  const choices = long ? division : packing;
  const [n,d] = choices[choice];
  const q = Math.floor(n/d);
  const r = n%d;
  return <section id="division-lab" className="resource-preview measure-lab" dir="rtl" lang="he">
    <h2>{long ? "איך מעבירים שארית לטור הבא?" : "כמה קופסאות מלאות וכמה צריך בסך הכול?"}</h2>
    <p>{long ? "חשבו את המנה משמאל לימין. כל מאה שנותרה הופכת לעשר עשרות, וכל קבוצה של עשר שנותרה הופכת לעשר יחידות." :
      "אורזים כדורים בקופסאות של חמישה. כל שורה היא קופסה, כל עיגול הוא כדור וכל ריבוע מקווקו הוא מקום פנוי."}</p>
    <fieldset>
      <legend>{long ? "בחרו תרגיל" : "בחרו כמות כדורים"}</legend>
      {choices.map(([value,divisor],i)=><label key={value}>
        <input type="radio" name="division-lab" checked={choice===i} onChange={()=>setChoice(i)}/>
        {long ? <bdi dir="ltr">{value} ÷ {divisor}</bdi> : <>{value} כדורים</>}
      </label>)}
    </fieldset>
    <p>{long ? <>מחלקים {n} ב־{d}. חשבו בכל שלב מה נשאר להמרה.</> :
      <>יש {n} כדורים. ממלאים כל קופסה לפני שפותחים את הבאה.</>}</p>
    {!long && <Boxes n={n} d={d}/>}
    <Check key={n} task={(long ? columns : cases)[choice]} />
    <details key={choice}>
      <summary>{long ? "הצגת שלבי החילוק והבדיקה" : "בדיקת האריזה"}</summary>
      {long && <Steps n={n} d={d}/>}
      <p>{long ? [
        "נשארו שתי מאות. מחליפים אותן בעשרים עשרות ומצרפים שלוש עשרות. מתוך 23 עשרות נשארות שלוש, ולכן מחלקים לבסוף 38 יחידות.",
        "שתי עשרות אינן מספיקות לחלוקה לשמונה. כותבים אפס בעשרות וממשיכים עם 24 יחידות. בלי האפס היינו קוראים 13 במקום 103.",
        "חמש יחידות אינן מספיקות לחלוקה לשש. כותבים אפס ביחידות ומסיימים בשארית חמש.",
        "אחרי חלוקת תשע מאות נשארת מאה. מחלקים 15 עשרות בין שמונה קבוצות, ונותרות שבע עשרות. ממירים אותן ומצרפים שתי יחידות. כעת מחלקים 72 יחידות בשמונה ומקבלים תשע ללא שארית.",
      ][choice] : <>{q} קופסאות מלאות. {r ? <>את השארית אורזים בקופסה נוספת. צריך {q+1} קופסאות ונשארים {d-r} מקומות פנויים.</> :
        "אין שארית, אין מקומות פנויים ואין צורך בקופסה נוספת."}</>}</p>
      <p>בדיקה בכפל ובחיבור <bdi dir="ltr">{q} × {d} + {r} = {n}</bdi></p>
    </details>
    <p>{long ? <Link href="/learn/fair-division-remainders#division-lab">איך מפרשים שארית בבעיית אריזה?</Link> :
      <Link href="/learn/long-division-with-remainder#division-lab">איך מחלקים מספר גדול בחילוק ארוך?</Link>}</p>
    <a href={`https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=${long?30:29}`}>יעד הלמידה במתמטיקה (באנגלית)</a>
  </section>;
}
