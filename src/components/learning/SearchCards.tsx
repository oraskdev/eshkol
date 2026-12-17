"use client";

import Link from "next/link";
import { useState } from "react";
import { narrow, nextCard, searchDecks, type SearchMode } from "@/lib/learning/search-cards";
import styles from "./SearchCards.module.css";

export function SearchCards({ mode }: { mode: SearchMode }) {
  const binary = mode === "binary";
  const decks = searchDecks[mode];
  const [round, setRound] = useState(0);
  const { cards, target } = decks[round];
  const [moves, setMoves] = useState<number[]>([]);
  const [mistake, setMistake] = useState<number | null>(null);
  const { lo, hi } = moves.reduce(({ lo, hi }, pos) =>
    narrow(mode, lo, hi, cards[pos - 1], target), { lo: 1, hi: Number(cards.length) });
  const expected = nextCard(mode, lo, hi);
  const last = moves.at(-1);
  const found = !!last && cards[last - 1] === target;
  const finished = found || expected === null;
  const range = lo === hi ? "נשאר רק מקום " + lo : "נשארו מקומות " + lo + " עד " + hi;

  function choose(pos: number) {
    if (finished || moves.includes(pos)) return;
    if (pos !== expected) {
      setMistake(pos);
      return;
    }
    setMistake(null);
    setMoves([...moves, pos]);
  }

  function start(index: number) {
    setRound(index);
    setMistake(null);
    setMoves([]);
  }

  return <section className={styles.lab} id="search-cards" lang="he" dir="rtl">
    <h2>{binary ? "חיפוש בינארי בכרטיסים" : "חיפוש סדרתי בכרטיסים"}</h2>
    <p>{binary
      ? "המספרים מסודרים מהקטן לגדול. בכל תור פתחו את הכרטיס האמצעי בטווח שנשאר. אם יש שני אמצעים, בחרו במקום שמספרו קטן יותר."
      : "הכרטיסים מעורבבים. פתחו כרטיס אחד בכל פעם, החל ממקום 1 ולפי סדר המקומות. עוצרים בפעם הראשונה שמוצאים את המספר."}</p>
    <div className={styles.play}>
      <div className={styles.score}>
        <strong>מחפשים את {target}</strong>
        <span>סבב {round + 1} מתוך {decks.length}</span>
        <span>בדיקות שבוצעו · {moves.length}</span>
      </div>
      <div className={styles.deck} role="group" aria-label="מקומות הכרטיסים משמאל לימין" dir="ltr">
        {cards.map((value, i) => {
          const pos = i + 1;
          const revealed = moves.includes(pos);
          const outside = pos < lo || pos > hi;
          const state = revealed ? (value === target ? "נמצא" : "נבדק") : outside ? "נפסל" : "סגור";
          return <button type="button" key={pos} dir="rtl" aria-disabled={revealed || finished || outside}
            aria-label={"מקום " + pos + ", " + state + (revealed ? ", ערך " + value : "")}
            data-state={state} onClick={() => { if (!outside) choose(pos); }}>
            <small>מקום {pos}</small>
            <b>{revealed ? value : outside ? "×" : "?"}</b>
            <small>{state}</small>
          </button>;
        })}
      </div>
      <div role="status" aria-atomic="true" className={styles.note}>
        {mistake !== null
          ? "מקום " + mistake + " לא מתאים לצעד הזה. " + range + ". " + (binary
            ? "חברו את שני הגבולות וחלקו בשתיים. עגלו למטה."
            : "בחרו במקום הראשון שעוד לא נבדק.")
          : found ? "מצאתם את " + target + " במקום " + last + "! מספר הבדיקות הכולל הוא " + moves.length + "."
          : expected === null ? "לא נשארו כרטיסים לבדיקה. המספר " + target + " חסר ברשימה. מספר הבדיקות הכולל הוא " + moves.length + "."
          : last ? "במקום " + last + " פתחנו את " + cards[last - 1] + ". " + (binary
            ? (cards[last - 1] < target ? "הערך קטן מדי ולכן ממשיכים למקומות הגבוהים יותר. " : "הערך גדול מדי ולכן ממשיכים למקומות הנמוכים יותר. ")
            : "זו אינה המטרה. ") + range + "."
          : "סבב " + (round + 1) + " · חפשו את " + target + ". איזה כרטיס פותחים קודם?"}
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => start((round + 1) % decks.length)}>{round === decks.length - 1 ? "לסבב הראשון" : "לסבב הבא"}</button>
        <button type="button" onClick={() => start(round)}>התחלה מחדש</button>
      </div>
    </div>
    <p>{binary ? "השוו את סבבים 3 ו־4. הרשימה זהה. מדוע מקום 8 דורש יותר בדיקות ממקום 4?" :
      "השוו את סבבים 3 ו־4. מדוע בדקתם אותו מספר כרטיסים למרות שרק באחד מהם מצאתם את המספר?"}</p>
    <p><Link href={"/learn/" + (binary ? "linear-search-worst-case" : "binary-search-interval") + "#search-cards"}>
      {binary ? "להשוואה עם חיפוש סדרתי" : "אתגר המשך לחטיבת הביניים · חיפוש בינארי ברשימה ממוינת"}
    </Link></p>
    <a href={"https://xlinux.nist.gov/dads/HTML/" + mode + "Search.html"}>
      הגדרת חיפוש {binary ? "בינארי" : "סדרתי"} במילון האלגוריתמים של NIST (באנגלית)
    </a>
  </section>;
}
