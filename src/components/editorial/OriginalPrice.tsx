"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { originalPriceTitle } from "@/lib/editorial/news-activities";
import styles from "./ComparisonLab.module.css";
import layout from "./OriginalPrice.module.css";

const copy = {
  he: {
    task: "הסכומים בדולרים הומצאו לתרגול. בחרו חשבון ונחשו כמה שילמו לפני ההתייקרות. בדקו אם הוספת האחוז למחיר שבחרתם מחזירה את הסכום בחשבון.",
    bill: "חשבון אחרי התייקרות", choose: "מה היה המחיר המקורי בדולרים?",
    start: "המחיר לפני השינוי", extra: "התוספת", result: "המחיר בחישוב שלכם",
    low: "עדיין חסר כסף. נסו מחיר התחלתי גבוה יותר.", high: "עברתם את הסכום בחשבון. נסו מחיר התחלתי נמוך יותר.",
    right: "נכון! המחיר והתוספת יחד שווים לסכום בחשבון.",
    why: "איך מחשבים לאחור בלי לנחש?",
    reason: "המחיר המקורי הוא 100%. התוספת מחושבת ממנו. אם נחסר את אותו אחוז מהמחיר החדש, נחסר יותר מדי כי המחיר החדש גבוה יותר.",
  },
  en: {
    task: "These dollar amounts are fictional. Pick a bill and predict the original price. Check whether applying the increase to your choice gives the total on the bill.",
    bill: "Bill after the increase", choose: "What was the original price in dollars?",
    start: "Original price", extra: "Increase", result: "Your calculated total",
    low: "The total is too low. Try a higher starting price.", high: "The total is too high. Try a lower starting price.",
    right: "Correct! Your price and the increase add up to the bill.",
    why: "How can you work backwards without guessing?",
    reason: "The original price represents 100%. The increase uses that price as its base. Subtracting the same percentage of the higher price would take off too much.",
  },
  ar: {
    task: "المبالغ بالدولار افتراضية للتدرّب. اختر فاتورة وقدّر السعر الأصلي. أضف الزيادة إلى السعر الذي اخترته وتحقّق من تطابق الناتج مع مبلغ الفاتورة.",
    bill: "الفاتورة بعد الزيادة", choose: "كم كان السعر الأصلي بالدولار؟",
    start: "السعر الأصلي", extra: "الزيادة", result: "المجموع حسب اختيارك",
    low: "المجموع أقل من المطلوب. جرّب سعرًا أصليًا أعلى.", high: "المجموع أكبر من المطلوب. جرّب سعرًا أصليًا أقل.",
    right: "صحيح! مجموع السعر والزيادة يساوي مبلغ الفاتورة.",
    why: "كيف نحسب السعر الأصلي من دون تخمين؟",
    reason: "يمثّل السعر الأصلي 100% ونحسب الزيادة على أساسه. إذا طرحنا النسبة نفسها من السعر الجديد الأعلى، فسنطرح مبلغًا أكبر من الزيادة.",
  },
  ru: {
    task: "Суммы в долларах придуманы для упражнения. Выберите счёт и предположите, какой была цена до повышения. Прибавьте к ней указанный процент и сравните результат с суммой в счёте.",
    bill: "Счёт после повышения", choose: "Какой была начальная цена в долларах?",
    start: "Начальная цена", extra: "Надбавка", result: "Сумма по вашему расчёту",
    low: "Сумма слишком мала. Выберите начальную цену повыше.", high: "Сумма слишком велика. Выберите начальную цену пониже.",
    right: "Верно! Начальная цена вместе с надбавкой даёт сумму в счёте.",
    why: "Как найти начальную цену без подбора?",
    reason: "Начальная цена составляет 100%. Именно от неё считают надбавку. Если вычесть тот же процент из новой, более высокой цены, мы вычтем слишком много.",
  },
};

const bills = [
  { total: 230, rate: 15, choices: [180, 200, 220] },
  { total: 360, rate: 20, choices: [300, 320, 340] },
  { total: 125, rate: 25, choices: [80, 96, 100] },
  { total: 550, rate: 10, choices: [490, 500, 510] },
];

export function OriginalPrice({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [index, setIndex] = useState(0);
  const [price, setPrice] = useState<number | null>(null);
  const { total, rate, choices } = bills[index];
  const original = total * 100 / (100 + rate);
  const extra = price === null ? 0 : price * rate / 100;
  const sum = (price ?? 0) + extra;
  return <section id="original-price" className={styles.lab} aria-labelledby="original-price-heading">
    <h2 id="original-price-heading">{originalPriceTitle[locale]}</h2>
    <p>{t.task}</p>
    <fieldset disabled={!ready} className={layout.options}>
      <legend>{t.bill}</legend>
      {bills.map(({ total, rate }, i) => <label key={total}>
        <input type="radio" name="bill" checked={index === i} onChange={() => { setIndex(i); setPrice(null); }} />
        <bdi dir="ltr">${total} (+{rate}%)</bdi>
      </label>)}
    </fieldset>
    <fieldset disabled={!ready} className={layout.options}>
      <legend>{t.choose}</legend>
      {choices.map(amount => <label key={amount}>
        <input type="radio" name="price" checked={amount === price} onChange={() => setPrice(amount)} />
        <bdi>{amount}</bdi>
      </label>)}
    </fieldset>
    <output aria-live="polite" aria-atomic="true">
      {price !== null && <>
        <span>{t.start}<bdi>{price}</bdi></span>
        <span>{t.extra}<bdi dir="ltr">{price} × {rate}% = {extra}</bdi></span>
        <span>{t.result}<bdi dir="ltr">{price} + {extra} = {sum}</bdi></span>
        <span>{sum === total ? t.right : sum < total ? t.low : t.high}</span>
      </>}
    </output>
    <details key={index}>
      <summary>{t.why}</summary>
      <p>{t.reason}</p>
      <p><bdi dir="ltr">{total} × 100 ÷ {100 + rate} = {original}</bdi></p>
      <p><bdi dir="ltr">{total} − {original} = {total - original}</bdi></p>
    </details>
  </section>;
}
