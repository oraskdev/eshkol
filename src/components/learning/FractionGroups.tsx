"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./fraction-check.module.css";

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
  return <section id="fraction-groups" className="resource-preview measure-lab" lang="he" dir="rtl">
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
    <GroupCheck key={"try-"+choice} inverse={inverse} take={take} groups={groups} size={size} />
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

// Numeric choices keep the exercise local. Each wrong answer represents a different model.
function GroupCheck({ inverse, take, groups, size }: {
  inverse: boolean; take: number; groups: number; size: number;
}) {
  const [attempt, setAttempt] = useState<number>();
  const [second, setSecond] = useState(false);
  const total = size * groups;
  const selected = size * take;
  const missing = total - selected;
  const target = second ? missing : inverse ? total : selected;
  const prompt = second
    ? "כמה אסימונים יש בכל העמודות בלי כוכב יחד?"
    : inverse ? "כמה אסימונים יש בכל העמודות יחד?" : "כמה אסימונים יש בעמודות עם כוכב?";
  const options = [total, missing, selected === missing ? size + groups : selected].sort((a, b) => a - b);
  const correct = attempt === target;
  const feedback = attempt === undefined ? "בחרו מספר ובדקו את החישוב."
    : correct ? second
      ? <>נכון! מחסרים את האסימונים המסומנים מהשלם. <bdi dir="ltr">{total} − {selected} = {missing}</bdi></>
      : <>נכון! בכל עמודה יש {size} אסימונים. <bdi dir="ltr">{inverse ? groups : take} × {size} = {target}</bdi></>
    : selected === missing && attempt === size + groups ? "חיברתם את מספר העמודות למספר האסימונים. בכל עמודה יש אותה כמות. נסו לספור לפי קבוצות."
    : attempt === total ? "זה מספר האסימונים בשלם. שימו לב אילו עמודות צריך לספור."
    : attempt === selected ? second ? "ספרתם את העמודות עם הכוכב. נסו לספור את השאר."
      : "זו רק העמודה הגלויה. חשבו כמה אסימונים יש בכל העמודות יחד."
    : inverse ? "ספרתם רק את העמודות בלי כוכב. הוסיפו גם את העמודה הגלויה."
      : "ספרתם את העמודות בלי כוכב. כמה אסימונים יש דווקא בעמודות המסומנות?";
  return <div className={styles.check}>
    <div role="group" aria-labelledby="group-prompt">
      <strong id="group-prompt" tabIndex={-1}>{prompt}</strong>
      <div className={styles.choices} dir="ltr">
        {options.map(n => <button key={n} type="button" aria-pressed={attempt === n}
          onClick={() => setAttempt(n)}>{n}</button>)}
      </div>
    </div>
    <p role="status" aria-atomic="true">{feedback}</p>
    <button type="button" onClick={() => {
      setSecond(!second);
      setAttempt(undefined);
      document.getElementById("group-prompt")?.focus();
    }}>{second ? "חזרה לשאלה הראשונה" : "לשאלה על האסימונים שנותרו"}</button>
  </div>;
}
