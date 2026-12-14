"use client";

import { useRef, useState } from "react";
import { isolateMath } from "@/lib/learning/math-direction";
import type { PracticePrompt } from "@/lib/learning/measurement-practice";
import styles from "./practice.module.css";

// Let the browser move an equation to the next line as one unit when it fits.
function practiceText(text: string) {
  return isolateMath(text).split(/(\u2066[^\u2069]*\u2069)/u).map((part, i) =>
    part.startsWith("\u2066") && part.includes("=")
      ? <bdi dir="ltr" className={styles.equation} key={i}>{part}</bdi>
      : part
  );
}

export function PracticeList({ questions }: { questions: PracticePrompt[] }) {
  // A check means "I tried this", never correctness or a recorded learning event.
  const [attempted, setAttempted] = useState<Set<number>>(() => new Set());
  const list = useRef<HTMLOListElement>(null);
  const next = questions.findIndex((_, i) => !attempted.has(i));
  const jump = next < 0 ? null : (
    <button className={styles.jump} type="button" onClick={() => list.current?.children[next]?.querySelector("p")?.focus()}>
      לשאלה {next + 1} שעדיין לא סומנה
    </button>
  );

  return <>
    <div className={styles.tracker}>
      <div>
        <strong role="status" aria-atomic="true">סימנתי {attempted.size} מתוך {questions.length} שאלות</strong>
        <progress aria-label="שאלות שסימנתי" max={questions.length} value={attempted.size} />
        <small>הסימון הוא לתרגול עצמי בלבד. הוא מתאפס בטעינה מחדש.</small>
      </div>
      {jump}
    </div>
    <ol ref={list} className={styles.tasks}>
      {questions.map(({ prompt, hint }, i) => (
        <li key={prompt}>
          <p className={styles.prompt} tabIndex={-1}>{practiceText(prompt)}</p>
          <div className={styles.actions}>
            <label className={styles.mark}>
              <input type="checkbox" autoComplete="off" checked={attempted.has(i)}
                onChange={event => {
                  const selected = event.currentTarget.checked;
                  setAttempted(previous => {
                    const updated = new Set(previous);
                    if (selected) updated.add(i);
                    else updated.delete(i);
                    return updated;
                  });
                }} />
              ניסיתי את שאלה {i + 1}
            </label>
            {hint && (
              <details>
                <summary>רמז לשאלה {i + 1}</summary>
                <p>{practiceText(hint)}</p>
              </details>
            )}
          </div>
        </li>
      ))}
    </ol>
    <div className={styles.finish}>
      {jump ?? <p>סימנתם את כל השאלות. עכשיו אפשר להשוות את דרך הפתרון לפתרונות שבקובץ השיעור.</p>}
    </div>
  </>;
}
