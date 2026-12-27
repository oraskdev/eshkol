"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    title: "מה אפשר להוכיח על הממוצע?",
    intro: "הסכום של 11 מענקים גדול מ־136 מיליון דולר. בחרו מספר ושערו אם הממוצע בהכרח גדול ממנו. כל הסכומים במיליוני דולרים.",
    label: "המספר להשוואה", total: "סכום אילו הממוצע היה בדיוק המספר שבחרתם",
    yes: "כן. הסכום שחישבתם אינו עולה על 136. הסכום בפועל גדול יותר ולכן גם הממוצע גדול מהמספר שבחרתם.",
    maybe: "אין די מידע. גם הסכום שחישבתם גדול מ־136. הממוצע יכול להיות שווה בדיוק למספר שבחרתם ועדיין להתאים לדיווח.",
    task: "מדוע התשובה משתנה בין 12.36 ל־12.37?",
    answer: "מכפלה אחת היא 135.96 והשנייה 136.07. רק הראשונה נמצאת מתחת לסף. עיגול של שתי התוצאות למיליונים שלמים היה מסתיר את ההבדל.",
    challenge: "האם כל מענק גדול מ־12? בדוגמה דמיונית מענק אחד של מיליון ועשרה מענקים של 14 מיליון מסתכמים ב־141 מיליון. הממוצע גדול מ־12 גם כשמענק אחד קטן ממנו.",
  },
  en: {
    title: "What can we prove about the mean?",
    intro: "Eleven awards total more than 136 million dollars. Pick a number and predict whether the mean must exceed it. All amounts are in millions of dollars.",
    label: "Number to compare", total: "Total if the mean equalled your number",
    yes: "Yes. Your total is at most 136. The actual total is higher, so the mean must exceed your number.",
    maybe: "We cannot tell. Your total also exceeds 136. A mean equal to your number would fit the report.",
    task: "Why does the answer change between 12.36 and 12.37?",
    answer: "The products are 135.96 and 136.07. Only the first is below the threshold. Rounding both to whole millions would hide the difference.",
    challenge: "Must every award exceed 12? Imagine one award of 1 million and ten of 14 million each. The total is 141 million. The mean exceeds 12 even though one award falls below it.",
  },
  ar: {
    title: "ماذا نثبت عن المتوسّط؟",
    intro: "تجاوز مجموع 11 منحة 136 مليون دولار. اختاروا عددًا وتوقّعوا هل يجب أن يكون المتوسّط أكبر منه. جميع المبالغ بملايين الدولارات.",
    label: "عدد للمقارنة", total: "المجموع لو ساوى المتوسّط العدد المختار",
    yes: "نعم. المجموع المحسوب لا يتجاوز 136. المجموع الفعلي أكبر، لذا يجب أن يتجاوز المتوسّط العدد المختار.",
    maybe: "المعلومات غير كافية. المجموع المحسوب أيضًا أكبر من 136. يمكن أن يساوي المتوسّط العدد المختار تمامًا ويظلّ متوافقًا مع التقرير.",
    task: "لماذا تتغيّر الإجابة بين 12.36 و12.37؟",
    answer: "ناتجا الضرب هما 135.96 و136.07. الأول وحده دون الحدّ. تقريب الناتجين إلى أقرب مليون يخفي الفرق.",
    challenge: "هل تتجاوز كل منحة 12 مليونًا؟ تخيّلوا منحة بمليون وعشر منح بقيمة 14 مليونًا لكل منها. المجموع 141 مليونًا. المتوسّط أكبر من 12 رغم وجود منحة أصغر منه.",
  },
  ru: {
    title: "Что можно доказать о среднем?",
    intro: "Сумма 11 грантов превысила 136 миллионов долларов. Выберите число и предположите, обязательно ли среднее больше него. Все суммы даны в миллионах долларов.",
    label: "Число для сравнения", total: "Общая сумма при среднем, равном выбранному числу",
    yes: "Да. Полученная сумма не превышает 136. Фактическая сумма больше, поэтому и среднее обязательно выше выбранного числа.",
    maybe: "Данных недостаточно. Полученная сумма тоже больше 136. Среднее может в точности равняться выбранному числу, и это согласуется с сообщением.",
    task: "Почему ответ меняется между 12,36 и 12,37?",
    answer: "Произведения равны 135,96 и 136,07. Только первое меньше порога. Округление до целых миллионов скрыло бы разницу.",
    challenge: "Каждый ли грант больше 12 миллионов? Представьте один грант на миллион и десять по 14 миллионов. Всего 141 миллион. Среднее выше 12, хотя один грант меньше.",
  },
};

const choices = [1200, 1236, 1237, 1300];

export function GrantLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  // Compare hundredths of a million before formatting either side.
  const [hundredths, setHundredths] = useState(1236);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const total = 11 * hundredths;
  const amount = (n: number) => String(n / 100).replace(".", locale === "ru" ? "," : ".");
  return (
    <section className={styles.lab} id="grant-lab">
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <label>
        {t.label}
        <select dir="ltr" disabled={!ready} value={hundredths}
          onChange={event => setHundredths(Number(event.target.value))}>
          {choices.map(n => <option key={n} value={n}>{amount(n)}</option>)}
        </select>
      </label>
      <output aria-live="polite" aria-atomic="true">
        <span>{t.total}<bdi dir="ltr">11 × {amount(hundredths)} = {amount(total)}</bdi></span>
        <span>{total <= 13600 ? t.yes : t.maybe}</span>
      </output>
      <details>
        <summary>{t.task}</summary>
        <p>{t.answer}</p>
        <p>{t.challenge}</p>
      </details>
    </section>
  );
}
