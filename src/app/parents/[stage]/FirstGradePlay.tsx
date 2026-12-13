"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { firstGradeTracks } from "@/lib/learning/first-grade-play";
import styles from "./play.module.css";

export function FirstGradePlay() {
  // Don't accept taps until the click handlers can respond.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [track, setTrack] = useState(0);
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState("");
  const question = useRef<HTMLHeadingElement>(null);
  const { name, subject, rounds } = firstGradeTracks[track];
  const round = rounds[index];
  const dots = round.dots ?? 0;
  const solved = pick === round.answer;
  const last = index === rounds.length - 1;
  function start(next: number, step = 0) {
    setTrack(next);
    setIndex(step);
    setPick("");
    question.current?.focus();
  }
  return (
    <section className={styles.play} id="play" aria-label="משחקים לכיתה א׳">
      <noscript>למשחק הפעילו JavaScript או עברו <a href="#try">לפעילות עם פתקים וציורים</a>.</noscript>
      <div className={styles.row} role="group" aria-label="בחירת משחק">
        {firstGradeTracks.map((item, i) => (
          <button type="button" disabled={!ready} key={item.name} aria-pressed={i === track}
            onClick={() => { if (i !== track) start(i); }}>{item.name}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <span>{name} · שאלה {index + 1} מתוך {rounds.length}</span>
        <h2 id="challenge" ref={question} tabIndex={-1}>{round.prompt}</h2>
        {dots > 0 && <div dir="ltr" className={styles.frame} role="img"
          aria-label={Array.from({ length: 10 }, (_, i) => i < dots ? "מלא" : "ריק").join(", ")}>
          {Array.from({ length: 10 }, (_, i) => <span key={i} data-full={i < dots} />)}
        </div>}
      </div>
      <div className={styles.answers} role="group" aria-labelledby="challenge">
        {round.options.map(option => (
          <button type="button" disabled={!ready} key={option} aria-disabled={solved}
            data-result={option === pick ? (solved ? "right" : "retry") : undefined}
            onClick={() => { if (!solved) setPick(option); }}>{option}</button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {pick && <p>{solved ? "נָכוֹן! " + round.why : pick + " — נְנַסֶּה שׁוּב. " + round.hint}</p>}
        {solved && last && <strong>סיימתם את כל חמש השאלות!</strong>}
      </div>
      {solved && <div className={styles.more}>
        <button type="button" onClick={() => start(track, last ? 0 : index + 1)}>
          {last ? "לשחק שוב" : "לשאלה הבאה"}
        </button>
        {last && <Link href={"/worksheets/grades/1/" + subject}>
          {subject === "math" ? "לדפי עבודה בחשבון" : "לדפי עבודה בעברית"}
        </Link>}
      </div>}
    </section>
  );
}
