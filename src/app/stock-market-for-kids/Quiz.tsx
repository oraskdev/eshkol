"use client";

import { useState } from "react";
import type { Challenge } from "@/lib/learning/lemonade";
import s from "./lesson.module.css";

export function Quiz({ task, yes, retry }: { task: Challenge; yes: string; retry: string }) {
  const [choice, setChoice] = useState<number>();
  const solved = choice === task.correct;
  return (
    <section className={s.quiz} aria-labelledby="question">
      <h2 id="question">{task.ask}</h2>
      <div>
        {task.answers.map((answer, i) => (
          <button key={i} type="button" aria-pressed={choice === i} onClick={() => setChoice(i)}>{answer}</button>
        ))}
      </div>
      <p role="status">{choice !== undefined && (solved ? yes + " " + task.explanation : task.answers[choice] + " · " + retry)}</p>
    </section>
  );
}
