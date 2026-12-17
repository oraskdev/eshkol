"use client";

import { useRef, useState } from "react";
import { isolateMath } from "@/lib/learning/math-direction";
import styles from "./practice-bank.module.css";

type Exercise = { index: number; skill: string; prompt: string };
type Result = { correct: boolean; answer: string; why: string };

export function PracticeBank({ slug, total, first }: { slug: string; total: number; first: Exercise }) {
  const [item, setItem] = useState<Exercise>(first);
  const [response, setResponse] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [score, setScore] = useState({ tried: 0, right: 0 });
  const input = useRef<HTMLInputElement>(null);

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

  async function next() {
    setBusy(true);
    setError("");
    try {
      let i = Math.floor(Math.random() * total);
      if (i === item.index) i = (i + 1) % total;
      const res = await fetch(`/api/learning/practice-bank/${slug}?i=${i}`);
      if (!res.ok) throw new Error();
      setItem((await res.json()) as Exercise);
      setResult(null);
      setResponse("");
      input.current?.focus();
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
        <span role="status" aria-atomic="true">{score.tried > 0 ? `${score.right} נכונות מתוך ${score.tried}` : `תרגיל ${item.index + 1} מתוך ${total}`}</span>
      </p>
      <p className={styles.prompt}>{isolateMath(item.prompt)}</p>
      <form className={styles.form} onSubmit={check}>
        <label htmlFor={`bank-${slug}`}>התשובה שלי</label>
        <input id={`bank-${slug}`} ref={input} value={response} onChange={(e) => setResponse(e.target.value)}
          autoComplete="off" inputMode="text" maxLength={80} disabled={!!result} dir="auto" />
        <button type="submit" disabled={busy || !!result || !response.trim()}>בדיקה</button>
      </form>
      <div aria-live="polite">
        {result && (
          <div className={result.correct ? styles.right : styles.wrong}>
            <strong>{result.correct ? "נכון! ✓" : "עוד לא. זו התשובה:"}</strong>
            <p>{isolateMath(result.answer)}</p>
            <p className={styles.why}><span>הפתרון: </span>{isolateMath(result.why)}</p>
          </div>
        )}
        {error && <p className={styles.error}>{error}</p>}
      </div>
      <button className={styles.next} type="button" onClick={next} disabled={busy}>תרגיל אחר ←</button>
    </div>
  );
}
