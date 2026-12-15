"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import chart from "./graph-builder.module.css";

const lessons = {
  pictures: { slug: "grade-three-picture-graph-key", title: "בונים תרשים תמונות לפי מקרא", next: "bars",
    rounds: [[2, 6, 10], [3, 15, 6], [5, 10, 20], [4, 16, 12], [3, 9, 18], [2, 12, 2]] },
  bars: { slug: "grade-three-scaled-bar-comparison", title: "בונים תרשים עמודות ומשווים כמויות", next: "pictures",
    rounds: [[5, 20, 10], [4, 8, 20], [3, 18, 9], [2, 2, 8], [5, 15, 30], [4, 20, 16]] },
} as const;

export function GraphBuilder({ kind }: {kind: keyof typeof lessons}) {
  const [round, setRound] = useState(0);
  const [counts, setCounts] = useState([0, 0]);
  const [checked, setChecked] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const lesson = lessons[kind];
  const next = lessons[lesson.next];
  const bars = kind === "bars";
  const [step, first, second] = lesson.rounds[round];
  const targets = [first, second];
  const labels = ["בוקר", "ערב"];
  const unit = bars ? "מרווחים" : "עיגולים";
  const wrong = targets.findIndex((n, i) => counts[i] * step !== n);
  const done = checked && wrong === -1;

  function change(index: number, delta: number) {
    setChecked(false);
    setCounts(prev => prev.map((n, i) => i === index ? Math.max(0, Math.min(6, n + delta)) : n));
  }

  function start(index: number) {
    setCounts([0, 0]);
    setChecked(false);
    setRound(index);
    prompt.current?.focus();
  }

  return <section id="graph-builder" className={styles.lab} lang="he" dir="rtl" aria-labelledby="builder-title">
    <h2 id="builder-title">{lesson.title}</h2>
    <h3 ref={prompt} tabIndex={-1}>משימה {round+1} מתוך {lesson.rounds.length} · השאלת ספרים</h3>
    <p>בבוקר הושאלו <strong>{first}</strong> ספרים ובערב <strong>{second}</strong>. התאימו את שתי השורות בעזרת הפלוס והמינוס.</p>
    <p className={chart.key}>{bars ? "כל מרווח מייצג" : "כל עיגול מייצג"} {step} ספרים</p>
    {labels.map((name,i) => <div key={name} role="group" aria-label={name} className={chart.card}>
      <div className={chart.label}><strong>{name}</strong><span>יעד של {targets[i]} ספרים</span></div>
      <div className={bars ? chart.bars : chart.dots} dir="ltr" aria-hidden="true">
        {Array.from({length:6},(_,j) => <span key={j} data-filled={j<counts[i]} />)}
      </div>
      {bars && <div className={chart.scale} dir="ltr" aria-hidden="true">
        {Array.from({length:7},(_,j) => <span key={j}>{step*j}</span>)}
      </div>}
      <div className={styles.row}>
        <button type="button" aria-label={"הוספה בשורת "+name} disabled={done || counts[i]===6} onClick={()=>change(i,1)}>+</button>
        <output aria-label={"כמות בשורת "+name}>{counts[i] === 1 ? (bars ? "מרווח אחד" : "עיגול אחד") : counts[i]+" "+unit}<br/>{counts[i]*step} ספרים</output>
        <button type="button" aria-label={"הפחתה בשורת "+name} disabled={done || !counts[i]} onClick={()=>change(i,-1)}>−</button>
      </div>
    </div>)}
    <div className={styles.feedback} role="status" aria-atomic="true">
      {checked && (done
        ? <p>נכון! ב{first > second ? "בוקר" : "ערב"} הושאלו יותר ספרים. ההפרש הוא <bdi dir="ltr">{Math.max(first,second)} − {Math.min(first,second)} = {Math.abs(first-second)}</bdi> ספרים.</p>
        : <p>בשורת ה{labels[wrong]} יש {counts[wrong]*step} ספרים. {counts[wrong]*step < targets[wrong] ? "הוסיפו" : "הפחיתו"} בקפיצות של {step} עד שתגיעו ליעד.</p>)}
    </div>
    <div className={styles.row}>
      <button type="button" onClick={()=>done ? start((round+1)%lesson.rounds.length) : setChecked(true)}>
        {done ? round===lesson.rounds.length-1 ? "סיבוב חדש" : "למשימה הבאה" : "בדיקת התרשים"}
      </button>
      <button type="button" onClick={()=>start(round)}>איפוס</button>
    </div>
    <Link href={"/learn/"+next.slug+"#graph-builder"}>{next.title}</Link>
  </section>;
}
