"use client";

import { useState } from "react";
import type { russianPlay } from "@/lib/learning/preschool-ru";
import styles from "./RussianPlay.module.css";

export function RussianPlay({ rounds }: { rounds: NonNullable<(typeof russianPlay)[string]> }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const round = rounds[index];
  const solved = choice === round.answer;
  const last = index === rounds.length - 1;

  return (
    <section className={styles.play} aria-labelledby="play-title">
      <h2 id="play-title" tabIndex={-1}>Поиграем вместе</h2>
      <p>Взрослый читает задание вслух. Ребёнок может показать ответ.</p>
      <div aria-live="polite" aria-atomic="true">
        <strong>Задание {index + 1} из {rounds.length}</strong>
        <div className={styles.diagram} role="img" aria-label={round.spoken}>
          {round.picture.split("\n").map((row, i) => (
            <div key={i}>{row.split(" ").map((symbol, j) => <span key={j}>{symbol}</span>)}</div>
          ))}
        </div>
        <strong id="play-question">{round.prompt}</strong>
      </div>
      <div className={styles.answers} role="group" aria-labelledby="play-question">
        {round.choices.map(value => (
          <button type="button" key={value} aria-pressed={choice === value}
            disabled={solved && choice !== value} onClick={() => setChoice(value)}>{value}</button>
        ))}
      </div>
      <p role="status">{choice && (solved ? "Верно! " + round.reason : "Попробуй ещё. " + round.hint)}</p>
      <button className={styles.next} type="button" disabled={!solved} onClick={() => {
        setIndex(last ? 0 : index + 1);
        setChoice("");
        document.getElementById("play-title")?.focus();
      }}>{last ? "Сыграть ещё раз" : "Дальше"}</button>
    </section>
  );
}
