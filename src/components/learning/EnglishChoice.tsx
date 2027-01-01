"use client";

import { practiceLabels } from "./english-practice-labels";
import { useState } from "react";
import styles from "./EnglishExample.module.css";

export function EnglishChoice({ answer, choice, lang }: {
  lang: keyof typeof practiceLabels;
  answer: string;
  choice: { alternative: string; hint: string; answerFirst: boolean };
}) {
  const labels = practiceLabels[lang];
  const [selected, select] = useState<string>();
  const options = [answer, choice.alternative];
  if (!choice.answerFirst) options.reverse();
  return (
    <div className={styles.practice}>
      <div role="group" aria-label={labels.group}>
        {options.map(option => (
          <button type="button" key={option} aria-pressed={selected === option}
            onClick={() => select(option)}>
            <bdi lang="en" dir="ltr">{option}</bdi>
          </button>
        ))}
      </div>
      <p role="status">
        {!selected ? labels.prompt : selected === answer
          ? labels.correct
          : labels.retry + " " + choice.hint}
      </p>
    </div>
  );
}
