"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./practice-bank.module.css";

// Keep each mathematical run (numbers, x, brackets, operators, coordinates) in
// left-to-right order inside the Hebrew sentence.
const NUMBER = "-?\\d+(?:\\.\\d+)?(?:/\\d+)?";
const TERM = `(?:\\(${NUMBER}, ${NUMBER}\\)|${NUMBER}\\u00b2?|x|[()])`;
const RUN = new RegExp(`${TERM}(?:[ ]?(?:[+\\u2212\\u00d7\\u00f7=^]|10\\^)?[ ]?${TERM})*[\\u00b2\\u00b0]?`, "g");
const OPERATOR = /[+\u2212\u00d7\u00f7=^\u00b2]|^\(|\d\(|^-\d/;

export function mathText(text: string) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RUN)) {
    const run = m[0];
    if (!OPERATOR.test(run)) continue;
    parts.push(text.slice(last, m.index), <bdi dir="ltr" className={styles.math} key={m.index}>{run}</bdi>);
    last = m.index! + run.length;
  }
  parts.push(text.slice(last));
  return parts;
}

type Exercise = { index: number; skill: string; prompt: string };
type Result = { correct: boolean; answer: string; why: string };

export function PracticeBank({ slug, total, first, weightedStart = -1 }: { slug: string; total: number; first: Exercise; weightedStart?: number }) {
  const [item, setItem] = useState<Exercise>(first);
  const [response, setResponse] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [score, setScore] = useState({ tried: 0, right: 0 });
  const input = useRef<HTMLInputElement>(null);

  const [weightedIndex, setWeightedIndex] = useState(weightedStart);
  const focusNext = useRef(false);
  const inWeighted = weightedStart >= 0 && item.index >= weightedStart;
  const position = item.index + 1 - (inWeighted ? weightedStart : 0);
  const count = inWeighted ? total - weightedStart : weightedStart > 0 ? weightedStart : total;
  useEffect(() => {
    if (focusNext.current) {
      input.current?.focus();
      focusNext.current = false;
    }
  }, [item]);

  async function check(event: React.FormEvent) {
    event.preventDefault();
    if (!response.trim() || busy || result) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/learning/practice-bank/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ i: item.index, response }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as Result;
      setResult(data);
      setScore((s) => ({ tried: s.tried + 1, right: s.right + (data.correct ? 1 : 0) }));
    } catch {
      setError("הבדיקה לא הצליחה. נסו שוב בעוד רגע.");
    } finally {
      setBusy(false);
    }
  }

  async function next(weighted = false) {
    setBusy(true);
    setError("");
    try {
      const ordinary = weightedStart > 0 ? weightedStart : total;
      let i = Math.floor(Math.random() * ordinary);
      if (i === item.index) i = (i + 1) % ordinary;
      if (weighted) i = weightedIndex + 1 < total ? weightedIndex + 1 : weightedStart;
      const res = await fetch(`/api/learning/practice-bank/${slug}?i=${i}`);
      if (!res.ok) throw new Error();
      const exercise = (await res.json()) as Exercise;
      if (weighted) setWeightedIndex(i);
      focusNext.current = true;
      setItem(exercise);
      setResult(null);
      setResponse("");
    } catch {
      setError("לא הצלחנו לטעון תרגיל חדש. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.bank}>
      <p className={styles.meta}>
        <span>{item.skill}</span>
        <span role="status" aria-atomic="true">{score.tried > 0 ? `${score.right} נכונות מתוך ${score.tried}` : `תרגיל ${position} מתוך ${count}`}</span>
      </p>
      <p id={`question-${slug}`} className={styles.prompt}>{mathText(item.prompt)}</p>
      <form className={styles.form} onSubmit={check}>
        <label htmlFor={`bank-${slug}`}>התשובה שלי</label>
        <input id={`bank-${slug}`} aria-describedby={`question-${slug}`} ref={input} value={response} onChange={(e) => setResponse(e.target.value)}
          autoComplete="off" inputMode="text" maxLength={80} disabled={!!result} dir="auto" />
        <button type="submit" disabled={busy || !!result || !response.trim()}>בדיקה</button>
      </form>
      <div aria-live="polite">
        {result && (
          <div className={result.correct ? styles.right : styles.wrong}>
            <strong>{result.correct ? "נכון! ✓" : "עוד לא. זו התשובה:"}</strong>
            <p>{mathText(result.answer)}</p>
            <p className={styles.why}><span>הפתרון: </span>{mathText(result.why)}</p>
          </div>
        )}
        {error && <p className={styles.error}>{error}</p>}
      </div>
      {weightedStart >= 0 && (
        <button className={styles.next} type="button" onClick={() => next(true)} disabled={busy}>
          {weightedIndex + 1 === total ? "חזרה לתרגיל השקלול הראשון" : "תרגיל שקלול נוסף"}
        </button>
      )}
      <button className={styles.next} type="button" onClick={() => next()} disabled={busy}>
        {weightedStart > 0 ? "תרגיל בממוצע רגיל" : "תרגיל אחר ←"}
      </button>
    </div>
  );
}
