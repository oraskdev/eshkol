"use client";

import { useState } from "react";
import { expression, intersect } from "@/lib/learning/line-lab";
import styles from "./LineLab.module.css";

const ticks = Array.from({ length: 15 }, (_, n) => n - 7);
const goals = [
  { text: <>מצאו ישר מקווקו שחותך את הכחול בנקודה <bdi dir="ltr">(3, 4)</bdi>.</>, hint: "נסו שיפוע אפס. באיזה גובה צריך להיות הישר האופקי?" },
  { text: "צרו שני ישרים שאין להם אף נקודה משותפת.", hint: "השוו את השיפועים ושמרו על גבהים שונים בציר האנכי." },
  { text: "הניחו את הישר המקווקו בדיוק על הישר הכחול.", hint: "השוו גם את השיפוע וגם את הגובה שבו כל ישר חוצה את הציר האנכי." },
];

function Plot({ m, b }: {m: number; b: number}) {
  const result = intersect(m, b);
  return <svg viewBox="-8 -8 16 16" role="img" aria-label="הישר הכחול רציף והישר הכתום מקווקו. התוצאה מתוארת גם בטקסט." direction="ltr">
    {ticks.map(i => <path key={i} d={`M-7 ${i}h14 M${i} -7v14`} stroke={i ? "#d2dfea" : "#52637a"} strokeWidth={i ? .04 : .08} />)}
    <g fill="#233957" fontSize=".68" textAnchor="middle">
      {[-6,-4,-2,2,4,6].map(i => <g key={i}>
        <text x={i} y={7.75}>{i}</text><text x={-7.55} y={.23-i}>{i}</text>
      </g>)}
      <text x={7.52} y={.2}>x</text><text y={-7.36}>y</text><text x={-.35} y={.74}>0</text>
    </g>
    <svg x="-7" y="-7" width="14" height="14" viewBox="-7 -7 14 14" overflow="hidden">
      <path d="M-7 6L7 -8" stroke="#1059ad" strokeWidth=".18" />
      <path d={`M-7 ${7*m-b}L7 ${-7*m-b}`} stroke="#ae410d" strokeWidth=".18" strokeDasharray=".42 .23" />
      {result.kind === "point" && <circle cx={result.x} cy={-result.y} r=".28" fill="#142b49" stroke="white" strokeWidth=".08" />}
    </svg>
  </svg>;
}

export function LineLab({ elimination }: {elimination: boolean}) {
  const [m, slope] = useState(-1);
  const [b, intercept] = useState(5);
  const [task, choose] = useState(0);
  const result = intersect(m, b);
  const solved = task === 0 ? result.kind === "point" && result.x === 3 : result.kind === (task === 1 ? "parallel" : "same");
  const rhs = expression(m, b);
  return <section id="line-lab" aria-labelledby="line-title" className={styles.lab}>
    <h2 id="line-title">איפה הישרים נפגשים?</h2>
    <p>כל נקודה משותפת מקיימת את שתי המשוואות. שנו את הישר הכתום ובדקו מתי יש פתרון יחיד, מתי אין פתרון ומתי יש אינסוף פתרונות.</p>
    <div className={styles.card}>
      <div className={styles.controls}>
        <div className={styles.legend}>כחול רציף <bdi dir="ltr">y = x + 1</bdi></div>
        <div className={styles.legend}>כתום מקווקו <bdi dir="ltr">y = {rhs}</bdi></div>
        <label>שיפוע הישר הכתום <bdi>{m}</bdi>
          <input type="range" dir="ltr" min="-2" max="3" value={m} onChange={e=>slope(e.currentTarget.valueAsNumber)} />
        </label>
        <label>גובה החיתוך עם ציר <bdi>y</bdi> <bdi>{b}</bdi>
          <input type="range" dir="ltr" min="-4" max="6" value={b} onChange={e=>intercept(e.currentTarget.valueAsNumber)} />
        </label>
        <div role="status" aria-atomic="true" className={styles.answer}>
          {result.kind === "point" ? <>נקודת החיתוך <bdi dir="ltr">{result.label}</bdi></> :
            result.kind === "parallel" ? "הישרים מקבילים ואין פתרון." : "הישרים מתלכדים ויש אינסוף פתרונות."}
          {solved && <strong>הצלחתם במשימה!</strong>}
        </div>
      </div>
      <Plot m={m} b={b} />
      <div className={styles.steps}>
        {elimination ? <>מחסרים את המשוואה הכחולה מהכתומה. שני איברי <bdi>y</bdi> מתבטלים. מעבירים את איברי <bdi>x</bdi> שמאלה.</> :
          <>מציבים את הביטוי הכחול במקום <bdi>y</bdi> במשוואה הכתומה ומכנסים איברים דומים.</>}
        <bdi dir="ltr">{elimination ? "0 = (" + rhs + ") − (x + 1)" : "x + 1 = " + rhs}</bdi>
        <bdi dir="ltr">{expression(1-m,0)} = {b-1}</bdi>
        {result.kind === "point" ? "מחלקים במקדם של הנעלם ומציבים במשוואה הכחולה כדי לקבל את הגובה." :
          result.kind === "same" ? "קיבלנו שוויון שנכון לכל ערך של הנעלם." : "קיבלנו סתירה, ולכן אין ערך שמתאים לשתי המשוואות."}
      </div>
      <div className={styles.mission}>
        <label>משימה <select value={task} onChange={e=>choose(Number(e.target.value))}>
          <option value="0">1 · פגיעה במטרה</option><option value="1">2 · מסילות</option><option value="2">3 · חפיפה</option>
        </select></label>
        <p>{goals[task].text}</p>
        <details key={task}><summary>רמז למשימה</summary>{goals[task].hint}</details>
        <button type="button" onClick={()=>{slope(-1);intercept(5);}}>איפוס הישרים</button>
      </div>
    </div>
    <a href={elimination ? "/learn/two-equations-substitution#line-lab" : "/learn/two-equations-elimination#line-lab"}>
      {elimination ? "לנסות את שיטת ההצבה" : "לנסות את שיטת החיבור"}
    </a>
  </section>;
}
