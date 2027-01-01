"use client";

import { useState } from "react";
import styles from "./EnglishExample.module.css";

export function EnglishChoice({ answer, choice }: {
  answer: string;
  choice: { alternative: string; hint: string; answerFirst: boolean };
}) {
  const [selected, select] = useState<string>();
  const options = [answer, choice.alternative];
  if (!choice.answerFirst) options.reverse();
  return (
    <div className={styles.practice}>
      <div role="group" aria-label="בחירת תשובה">
        {options.map(option => (
          <button type="button" key={option} aria-pressed={selected === option}
            onClick={() => select(option)}>
            <bdi lang="en" dir="ltr">{option}</bdi>
          </button>
        ))}
      </div>
      <p role="status">
        {!selected ? "בחרו תשובה כדי לבדוק אותה." : selected === answer
          ? "נכון! אפשר לפתוח את ההסבר ולבדוק את דרך הפתרון."
          : "נסו שוב. " + choice.hint}
      </p>
    </div>
  );
}
