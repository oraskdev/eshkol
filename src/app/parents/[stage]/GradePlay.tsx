"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Track } from "@/lib/learning/first-grade-play";
import styles from "./play.module.css";

function Diagram({ model }: { model: NonNullable<Track["rounds"][number]["diagram"]> }) {
  const decimal = model.kind === "decimal";
  const rows = decimal ? model.tens : model.rows;
  const columns = decimal ? 10 : model.columns;
  const ones = decimal ? model.ones : 0;
  const label = decimal ? `פסים של עשר: ${rows}. יחידות בודדות: ${ones}.`
    : `${rows} שורות, בכל שורה ${columns} נקודות.`;
  return (
    <div dir="ltr" className={styles.diagram} data-decimal={decimal} role="img" aria-label={label}>
      {Array.from({ length: rows + Number(ones > 0) }, (_, i) => (
        <div key={i} data-units={i === rows}>
          {Array.from({ length: i === rows ? ones : columns }, (_, j) => <span key={j} />)}
        </div>
      ))}
    </div>
  );
}

const shapeNames = new Map([["●","עיגול"],["▲","משולש"],["■","ריבוע"],["?","סימן שאלה"]]);

function Shape({ symbol }: { symbol: string }) {
  return <span className={styles.shape} aria-hidden="true" data-shape={symbol}>{symbol}</span>;
}

export function GradePlay({ grade, label, tracks }: { grade?: string; label: string; tracks: Track[] }) {
  // Don't accept taps until the click handlers can respond.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [track, setTrack] = useState(0);
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState("");
  const question = useRef<HTMLHeadingElement>(null);
  const { name, subject, rounds } = tracks[track];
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
    <section className={styles.play} id="play" aria-label={"משחקים ל" + label}>
      <noscript>למשחק הפעילו JavaScript או עברו <a href="#try">לתרגול המשותף</a>.</noscript>
      {!grade && <p className={styles.read}>למבוגרים · הקריאו את השאלה ואת האפשרויות. תנו לילדים להצביע ולבחור.</p>}
      <div className={styles.row} role="group" aria-label="בחירת משחק">
        {tracks.map((item, i) => (
          <button type="button" disabled={!ready} key={item.name} aria-pressed={i === track}
            onClick={() => { if (i !== track) start(i); }}>{item.name}</button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <span>{name} · שאלה {index + 1} מתוך {rounds.length}</span>
        <h2 id="challenge" ref={question} tabIndex={-1}>{round.prompt}</h2>
        {round.shapes && <div className={styles.ribbon} dir="rtl" role="img"
          aria-label={"מימין לשמאל: " + Array.from(round.shapes, s => shapeNames.get(s)).join(", ")}>
          {Array.from(round.shapes, (s, i) => <Shape key={i} symbol={s} />)}
        </div>}
        {round.diagram && <Diagram model={round.diagram} />}
        {dots > 0 && <div dir="ltr" className={styles.frame} role="img"
          aria-label={Array.from({ length: 10 }, (_, i) => i < dots ? "מלא" : "ריק").join(", ")}>
          {Array.from({ length: 10 }, (_, i) => <span key={i} data-full={i < dots} />)}
        </div>}
      </div>
      <div className={styles.answers} role="group" aria-labelledby="challenge">
        {round.options.map(option => (
          <button type="button" disabled={!ready} key={option} aria-disabled={solved} aria-label={shapeNames.get(option)}
            data-result={option === pick ? (solved ? "right" : "retry") : undefined}
            onClick={() => { if (!solved) setPick(option); }}>{shapeNames.has(option) ? <Shape symbol={option} /> : option}</button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {pick && <p>{solved ? "נָכוֹן! " + round.why : (shapeNames.get(pick) ?? pick) + " — נְנַסֶּה שׁוּב. " + round.hint}</p>}
        {solved && last && <strong>סיימתם את כל חמש השאלות!</strong>}
      </div>
      {solved && <div className={styles.more}>
        <button type="button" onClick={() => start(track, last ? 0 : index + 1)}>
          {last ? "לשחק שוב" : "לשאלה הבאה"}
        </button>
        {last && !grade && <a href="#try">לפעילות בלי מסך</a>}
        {last && grade && <Link href={"/worksheets/grades/" + grade + "/" + subject}>
          {subject === "math" ? "לדפי עבודה בחשבון" : "לדפי עבודה בעברית"}
        </Link>}
      </div>}
    </section>
  );
}
