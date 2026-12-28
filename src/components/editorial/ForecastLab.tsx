"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";
import choices from "./AudienceLab.module.css";
import chart from "./EnergyShift.module.css";

const words = {
  he: {
    title: "בדיקת תחזית · איך אותה תחזית מקבלת גם 75% וגם 50%?",
    setup: "בדוגמה דמיונית של עשר טיסות, החזאים צפו פס ממושך בארבע טיסות. בשלוש מהן הוא הופיע. בדקו מה קורה בשש הטיסות האחרות. הנתונים נועדו לתרגול ואינם תוצאות המחקר.",
    pick: "בכמה משש הטיסות האחרות הופיע פס ממושך שלא נחזה?",
    caption: "פס ממושך בעשר טיסות", forecast: "תחזית", yes: "נחזה פס", no: "לא נחזה פס",
    seen: "נצפה", absent: "לא נצפה", precision: "מתוך התחזיות להופעת פס, כמה התממשו?",
    recall: "מתוך הפסים שנצפו, כמה נחזו מראש?",
    goal: "שנו את מספר ההחמצות עד שרק מחצית מהפסים שנצפו נחזו מראש.",
    solved: "שלושה פסים נחזו ושלושה הוחמצו. שלוש מתוך ארבע התחזיות להופעת פס עדיין התממשו.",
    reveal: "למה המכנה משתנה?",
    why: "לשאלה הראשונה מחברים את שתי המשבצות בשורת התחזיות להופעת פס. לשנייה מחברים את הטור של הפסים שנצפו. כשיש שתי החמצות, שלושה מחמישה פסים נחזו מראש, כלומר 60%.",
  },
  en: {
    title: "Checking a forecast · How can the same forecast score both 75% and 50%?",
    setup: "In an invented set of ten flights, forecasters predicted persistent trails on four flights. Three of those left a trail. Explore the other six flights. These are practice numbers, separate from the study results.",
    pick: "How many of the other six left a persistent trail that was missed?",
    caption: "Persistent trails across ten flights", forecast: "Forecast", yes: "Trail predicted", no: "No trail predicted",
    seen: "Seen", absent: "Absent", precision: "Of the predictions of a trail, how many came true?",
    recall: "Of the trails seen, how many were predicted?",
    goal: "Change the number of misses until the forecast catches only half the trails seen.",
    solved: "Three trails were predicted and three were missed. Three of the four positive predictions still came true.",
    reveal: "Why does the denominator change?",
    why: "For the first question, add the two cells in the row for predicted trails. For the second, add the column of observed trails. With two misses, three of five trails were predicted, or 60%.",
  },
  ar: {
    title: "فحص التوقعات · كيف نحصل على 75٪ و50٪ للتوقع نفسه؟",
    setup: "في مثال افتراضي لعشر رحلات توقعنا بقاء أثر تكاثف في أربع رحلات. ظهر الأثر في ثلاث منها. استكشف الرحلات الست الأخرى. هذه أعداد للتدريب ولا تمثل نتائج الدراسة.",
    pick: "في كم رحلة من الست ظهر أثر طويل البقاء دون أن نتوقعه؟",
    caption: "آثار التكاثف طويلة البقاء في عشر رحلات", forecast: "التوقع", yes: "توقعنا أثرا", no: "لم نتوقع أثرا",
    seen: "ظهر أثر", absent: "لم يظهر", precision: "من بين التوقعات بظهور أثر، كم تحقّق منها؟",
    recall: "من بين الآثار المرصودة، كم أثرا توقعناه؟",
    goal: "غيّر عدد الآثار التي فاتتنا حتى نتوقع نصف الآثار المرصودة فقط.",
    solved: "توقعنا ثلاثة آثار وفاتتنا ثلاثة. وما زالت ثلاثة من التوقعات الأربعة بظهور أثر صحيحة.",
    reveal: "لماذا يتغير المقام؟",
    why: "للسؤال الأول اجمع الخليتين في صف توقع ظهور أثر. للثاني اجمع عمود الآثار المرصودة. عندما يفوتنا أثران نكون قد توقعنا ثلاثة من خمسة، أي 60٪.",
  },
  ru: {
    title: "Проверяем прогноз · Откуда берутся три четверти и половина?",
    setup: "В условном примере из десяти рейсов стойкий след ожидался у четырёх. У трёх из них он появился. Изучите остальные шесть рейсов. Это учебные данные, они не отражают результаты исследования.",
    pick: "У скольких из остальных шести рейсов появился стойкий след, которого не ожидали?",
    caption: "Стойкие следы на десяти рейсах", forecast: "Прогноз", yes: "След ожидался", no: "След не ожидался",
    seen: "Был след", absent: "Следа не было", precision: "Сколько прогнозов появления следа сбылось?",
    recall: "Какую долю замеченных следов предсказали?",
    goal: "Измените число пропусков так, чтобы прогноз охватил ровно половину замеченных следов.",
    solved: "Три следа предсказали и три пропустили. При этом три из четырёх прогнозов появления следа сбылись.",
    reveal: "Почему меняется знаменатель?",
    why: "Для первого вопроса сложите числа в строке ожидаемых следов. Для второго сложите числа в столбце замеченных следов. При двух пропусках предсказаны три следа из пяти, то есть 60%.",
  },
};

export function ForecastLab({ locale }: { locale: Locale }) {
  const t = words[locale];
  const [misses, setMisses] = useState(2);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const observed = 3 + misses;
  return <section className={styles.lab} id="forecast-lab" aria-labelledby="forecast-title">
    <h2 id="forecast-title">{t.title}</h2>
    <p>{t.setup}</p>
    <fieldset className={choices.scenarios} disabled={!ready}>
      <legend>{t.pick}</legend>
      {[0, 2, 3].map(count => <label key={count}>
        <input type="radio" name="missed-trails" checked={misses === count} onChange={() => setMisses(count)} />
        <bdi>{count}</bdi>
      </label>)}
    </fieldset>
    <table className={chart.readings}>
      <caption>{t.caption}</caption>
      <thead><tr><th scope="col">{t.forecast}</th><th scope="col">{t.seen}</th><th scope="col">{t.absent}</th></tr></thead>
      <tbody>
        <tr><th scope="row">{t.yes}</th><td>3</td><td>1</td></tr>
        <tr><th scope="row">{t.no}</th><td>{misses}</td><td>{6 - misses}</td></tr>
      </tbody>
    </table>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.precision}<bdi dir="ltr">3 / 4 = 75%</bdi></span>
      <span>{t.recall}<bdi dir="ltr">3 / {observed} = {300 / observed}%</bdi></span>
      <span>{misses === 3 ? t.solved : t.goal}</span>
    </output>
    <details><summary>{t.reveal}</summary><p>{t.why}</p></details>
  </section>;
}
