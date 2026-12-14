"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import styles from "./practice-lab.module.css";
import shopStyles from "./change-lab.module.css";

const shop = [
  ["מחברת", 13, 18, 16], ["סרגל", 8, 9, 6], ["צבעים", 17, 25, 15],
  ["גלויה", 5, 7, 4], ["מדבקות", 10, 14, 12], ["טושים", 19, 22, 19],
] as const;

function coins(change: number) {
  const result: number[] = [];
  for (const coin of [10, 5, 2, 1]) {
    while (change >= coin) {
      result.push(coin);
      change -= coin;
    }
  }
  return result;
}

export function ChangeLab({ payment }: { payment: 20 | 50 }) {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const [item, price, a, b] = shop[index];
  const bundle = payment === 50;
  const total = bundle ? a + b : price;
  const answer = payment - total;
  const bridge = Math.ceil(total / 10) * 10;
  const correct = pick === answer;
  const options = [answer, answer + 2, answer - 1];
  const secondItem = shop[(index + 1) % shop.length][0];
  function reset() {
    setPick(null);
    first.current?.focus();
  }
  return (
    <section id="change-lab" className={styles.lab} lang="he" dir="rtl" aria-labelledby="change-question">
      <h2 id="change-question">כמה עודף מגיע לנו?</h2>
      <p>{bundle ? "חברו את המחירים של שני המוצרים. " : "קראו את המחיר בקבלה. "}
        השלימו מהמחיר עד הסכום ששילמנו.</p>
      <strong>קנייה {index + 1} מתוך {shop.length}</strong>
      <dl className={shopStyles.receipt}>
        <div><dt>{item}</dt><dd>{bundle ? a : price} ₪</dd></div>
        {bundle && <div><dt>{secondItem}</dt><dd>{b} ₪</dd></div>}
        <div><dt>שילמנו</dt><dd>{payment} ₪</dd></div>
      </dl>
      <div className={styles.row} role="group" aria-label="עודף בשקלים">
        {options.map((_, i) => {
          const n = options[(i + index + 2) % options.length];
          return <button type="button" key={i} ref={i === 0 ? first : null}
            aria-pressed={pick === n} onClick={() => setPick(n)}>{n}</button>;
        })}
      </div>
      <div role="status" className={styles.feedback}>
        {correct ? <>
          <p>נכון! {bundle && <>סכום הקנייה הוא {total} ₪. </>}
            {bridge !== total && bridge !== payment ?
              <>נוסיף {bridge - total} כדי להגיע ל־{bridge}, ועוד {payment - bridge} כדי להגיע ל־{payment}.</> :
              <>נשלים מ־{total} ל־{payment} בצעד אחד.</>}
          </p>
          <bdi dir="ltr">{total} + {answer} = {payment}</bdi>
          <p>אפשר לקבל את העודף במטבעות האלה</p>
          <div className={shopStyles.coins}>{coins(answer).map((n, i) =>
            <span key={i}>{n} ₪</span>)}</div>
        </> : pick === null ? "בחרו את העודף בשקלים." :
          <>נסו שוב. המחיר והעודף שבחרתם יחד הם {total + pick} ₪, {pick > answer ? "יותר" : "פחות"} ממה ששילמנו.</>}
      </div>
      <div className={styles.row}>
        <button type="button" disabled={!correct} onClick={() => {
          setIndex((index + 1) % shop.length);
          reset();
        }}>{index === shop.length - 1 ? "לשחק שוב" : "לקנייה הבאה"}</button>
        <button type="button" disabled={pick === null} onClick={reset}>ניקוי הבחירה</button>
      </div>
      <Link href={bundle ? "/learn/change-from-twenty-shekels#change-lab" : "/learn/change-from-fifty-count-up#change-lab"}>
        {bundle ? "חזרה לקנייה בשטר של עשרים שקלים" : "לאתגר הבא · שני מוצרים ושטר של חמישים שקלים"}
      </Link>
    </section>
  );
}
