"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./tree-diary.module.css";

const diaries = [
  { name: "ליד הספסל", leaves: ["full", "gold", "bare", "new"], answer: 0,
    why: "בחורף הענפים חשופים ובאביב שוב צומחים עלים. זהו עץ נשיר." },
  { name: "ליד השער", leaves: ["full", "full", "full", "full"], answer: 1,
    why: "בכל ארבע העונות יש עלים ירוקים על הענפים. זהו עץ ירוק עד." },
  { name: "ליד המגלשה", leaves: ["full"], answer: 2,
    why: "בקיץ שני סוגי העצים יכולים להיות ירוקים. נחזור בחורף ונבדוק את אותו העץ." }
] as const;
const choices = ["עץ נשיר", "עץ ירוק עד", "צריך עוד תצפית"];
const labels = { full: "עלים ירוקים", gold: "עלים צהובים", bare: "ענפים חשופים", new: "עלים צעירים" };
const crowns = [[32,41],[75,43],[47,25],[63,25],[53,48]];

function Tree({ state }: { state: keyof typeof labels }) {
  return <svg viewBox="0 0 108 100" aria-hidden="true">
    <path fill="#e1f3fb" d="M0 0h108v100H0z"/>
    <circle cx="89" cy="15" r="8" fill="#ffcd58"/>
    <path fill="#badca0" d="M0 84Q46 72 108 84V100H0Z"/>
    <path d="M54 85V27M54 66L29 38M54 56L77 38M54 42L43 25M54 45L65 22M39 49V34M67 46L83 45" stroke="#71462f" strokeWidth="4" strokeLinecap="round" fill="none"/>
    {state !== "bare" && crowns.map(([x,y],i) =>
      <circle key={i} cx={x} cy={y} r={state === "new" ? 8 : 19}
        fill={state === "gold" ? ["#e99a21","#ffca50"][i%2] : ["#287957","#439550","#78b84d"][i%3]}/>)}
    {state === "gold" && <path d="M24 86Q27 75 37 84Q32 91 24 86M70 90Q76 79 84 88Q79 94 70 90" fill="#ab5707"/>}
  </svg>;
}

export function TreeDiary() {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<number>();
  const diary = diaries[index];
  const right = guess === diary.answer;
  return <section id="tree-diary" className={styles.diary} aria-labelledby="diary-title">
    <h2 id="diary-title">יומן העצים של נועה</h2>
    <p>בחרו עץ בחצר. בדקו מה רואים על הענפים בכל ציור.</p>
    <div className={styles.buttons} role="group" aria-label="בחרו עץ">
      {diaries.map(({name},i) => <button type="button" key={name} aria-pressed={i === index}
        onClick={() => {setIndex(i); setGuess(undefined);}}>{name}</button>)}
    </div>
    <ol className={styles.seasons} aria-label={"העץ " + diary.name}>
      {["קיץ","סתיו","חורף","אביב"].map((name,i) => {
        const state = diary.leaves[i];
        return <li key={name}><strong>{name}</strong>
          {state ? <><Tree state={state}/>{labels[state]}</> : <span>אין ציור</span>}
        </li>;
      })}
    </ol>
    <h3>מה אפשר ללמוד על העץ {diary.name}?</h3>
    <div className={styles.buttons} role="group" aria-label="מה למדתם מהציורים?">
      {choices.map((choice,i) => <button type="button" key={choice} aria-pressed={guess === i}
        onClick={() => setGuess(i)}>{choice}</button>)}
    </div>
    <p role="status">{guess === undefined ? "בחרו תשובה והסבירו איזה ציור עזר לכם." :
      right ? "נכון! " + diary.why : "נסו שוב. " + (diary.leaves.length === 1 ? "האם יש לנו ציור של החורף?" : "השוו בין הענפים בקיץ ובחורף.")}</p>
    <Link href="/learn/plant-roots-hold-and-drink">ומה עושים השורשים מתחת לאדמה?</Link>
  </section>;
}
