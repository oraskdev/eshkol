"use client";

import { useState } from "react";
import styles from "./ClassroomLab.module.css";

type Text = {
  intro: string;
  rounds: string[];
  records: string[];
  questions: string[];
  reasons: string[];
  pick: string;
  check: string;
  reset: string;
  score: string;
  key: string;
  right: string;
  retry: string;
  missing: string;
};

export function NumericActivity({ anchor, title, text: t, choices, solutions }: {
  anchor: string;
  title: string;
  text: Text;
  choices: string[][];
  solutions: number[];
}) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const correct = (id: number) => answers[id] === String(solutions[id]);
  return <section id={anchor} tabIndex={-1} className={styles.lab} aria-labelledby={anchor + "-title"}>
    <h2 id={anchor + "-title"}>{title}</h2>
    <p>{t.intro}</p>
    <dl className={styles.records}>{t.records.map((record, i) => <div key={i}>
      <dt>{t.rounds[i]}</dt><dd>{record}</dd>
    </div>)}</dl>
    <div className={styles.evidence}>
      {t.questions.map((question, id) => <label key={id}>
        {question}
        <select dir={answers[id] ? "ltr" : undefined} value={answers[id] ?? ""} onChange={event => {
          setAnswers({...answers, [id]: event.target.value});
          setChecked(false);
        }}>
          <option value="">{t.pick}</option>
          {choices[id].map((value, i) => <option dir="ltr" value={i} key={value}>{value}</option>)}
        </select>
        {checked && <span>{!answers[id] ? t.missing : correct(id) ? t.right : t.retry}</span>}
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={() => setChecked(true)}>{t.check}</button>
      <button type="button" onClick={() => { setAnswers({}); setChecked(false); }}>{t.reset}</button>
    </div>
    <div role="status" aria-atomic="true">{checked && <strong>{t.score} · <bdi dir="ltr">{t.questions.filter((_,i) => correct(i)).length} / {t.questions.length}</bdi></strong>}</div>
    <details><summary>{t.key}</summary>
      <ol>{solutions.map((value, i) => <li key={i}><strong dir="ltr">{choices[i][value]}</strong> · {t.reasons[i]}</li>)}</ol>
    </details>
  </section>;
}
