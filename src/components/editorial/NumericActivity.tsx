"use client";

import { useState, type ReactNode } from "react";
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

// A fixed navigation bar can cover a control that the browser considers
// scrolled into view. Check after native Tab scrolling, without moving focus.
function revealControl(control: HTMLElement) {
  if (!control.matches("select:focus-visible, button:focus-visible, summary:focus-visible")) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== control) return;
    const { left, width, top, bottom } = control.getBoundingClientRect();
    const visible = [top + 2, bottom - 2].every(y =>
      control.contains(document.elementFromPoint(left + width / 2, y)));
    if (!visible) control.scrollIntoView({ block: "center", behavior: "instant" });
  });
}

export function NumericActivity({ anchor, title, text: t, choices, solutions, pictures }: {
  anchor: string;
  title: string;
  text: Text;
  choices: string[][];
  solutions: number[];
  pictures?: readonly ReactNode[];
}) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const correct = (id: number) => answers[id] === String(solutions[id]);
  return <section id={anchor} tabIndex={-1} className={styles.lab} onFocus={event => revealControl(event.target)} aria-labelledby={anchor + "-title"}>
    <h2 id={anchor + "-title"}>{title}</h2>
    <p>{t.intro}</p>
    <dl className={styles.records} data-pictures={pictures ? "" : undefined}>{t.records.map((record, i) => <div key={i}>
      <dt>{t.rounds[i]}</dt><dd>{pictures?.[i]}{record}</dd>
    </div>)}</dl>
    <div className={styles.evidence} data-numeric="">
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
