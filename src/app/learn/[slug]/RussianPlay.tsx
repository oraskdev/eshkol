"use client";

import { useState } from "react";
import type { russianPlay } from "@/lib/learning/preschool-ru";
import styles from "./RussianPlay.module.css";

// Use the same triangle in each orientation, independent of font support.
const rotation: Record<string, number> = { "▲": 0, "▶": 90, "▼": 180, "◀": 270 };

function Shape({ symbol }: { symbol: string }) {
  if (symbol === "●" || symbol === "★") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {symbol === "●" ? <circle cx="20" cy="20" r="15" /> :
          <polygon points="20,1 25,14 39,15 28,24 32,38 20,30 8,38 12,24 1,15 15,14" />}
      </svg>
    );
  }
  if (symbol === "◆" || symbol === "■") {
    return <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="7" y="7" width="26" height="26" transform={symbol === "◆" ? "rotate(45 20 20)" : undefined} />
    </svg>;
  }
  if (symbol in rotation) {
    return <svg viewBox="0 0 40 40" aria-hidden="true">
      <polygon points="20,4 38,35 2,35" transform={`rotate(${rotation[symbol]} 20 20)`} />
    </svg>;
  }
  return symbol;
}

export function RussianPlay({ rounds }: { rounds: NonNullable<(typeof russianPlay)[string]> }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const round = rounds[index];
  const hidden = round.total ? round.total - round.picture.split(" ").length : 0;
  const solved = choice === round.answer;
  const last = index === rounds.length - 1;

  return (
    <section className={styles.play} aria-labelledby="play-title">
      <h2 id="play-title" tabIndex={-1}>Поиграем вместе</h2>
      <p>Взрослый читает задание вслух. Ребёнок может показать ответ.</p>
      <div aria-live="polite" aria-atomic="true">
        <strong>Задание {index + 1} из {rounds.length}</strong>
        {round.labels && <p>Одна точка — один голос.</p>}
        <div className={round.tiles ? styles.paths : styles.diagram} role="img"
          aria-label={hidden && solved ? round.spoken + " Открыли ещё " + hidden + "." : round.spoken}>
          {round.picture.split("\n").map((row, i) => (
            <div key={i}>
              {round.labels && <b className={styles.label}>{round.labels[i]}</b>}
              {row.split(" ").map((symbol, j) => <span key={j} data-empty={symbol === "□" || undefined}>
                {round.tiles ? null : <Shape symbol={symbol} />}
              </span>)}
            </div>
          ))}
          {hidden > 0 && <div className={styles.cloth}>
            {solved ? Array.from({ length: hidden }, (_, i) =>
              <span key={i}><Shape symbol="★" /></span>) : "?"}
          </div>}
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
