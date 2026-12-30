"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { mealForecastTitle } from "@/lib/editorial/news-activities";
import styles from "./MealForecast.module.css";

const copy = {
  he: {
    intro: "תרגיל דמיוני. בכל יום נדרשות 105 מנות. המטבח מכין בדיוק את הכמות שחזיתם לאותו יום. אי אפשר להעביר מנות בין הימים.",
    days: ["תחזית ליום הראשון", "תחזית ליום השני"],
    over: "עודף", under: "מחסור", exact: "התאמה מלאה",
    total: "סך המנות שהוכנו", need: "נדרשו", mean: "טעות מוחלטת ממוצעת ליום",
    cancel: "הסכום מתאים, אבל העודף ביום אחד מסתיר מחסור ביום האחר.",
    perfect: "שתי התחזיות מדויקות. אין עודף או מחסור.",
    hint: "הטעות בכל יום היא המרחק בין התחזית לביקוש. מחברים את שני המרחקים ומחלקים בשתיים.",
    question: "אפשר להכין 210 מנות בסך הכול ולטעות בחמש מנות בכל יום? הציגו דרך אחת.",
    answer: "הכינו 100 מנות ביום הראשון ו־110 בשני. חסרות חמש מנות ואחר כך יש חמש מיותרות. הטעות המוחלטת הממוצעת ירדה מ־15 ל־5 אף שהסכום נשאר 210.",
    reset: "חזרה לתחזיות המקוריות",
  },
  en: {
    intro: "Fictional example. People need 105 meals each day. The kitchen makes exactly your forecast for that day. Meals cannot carry over between days.",
    days: ["Day one forecast", "Day two forecast"],
    over: "Surplus", under: "Shortage", exact: "Exact match",
    total: "Meals prepared", need: "needed", mean: "Mean absolute error per day",
    cancel: "The total matches, but a surplus on one day hides a shortage on the other.",
    perfect: "Both forecasts match demand. No surplus or shortage.",
    hint: "Each day’s error is the distance between the forecast and demand. Add the two distances and divide by two.",
    question: "Can you prepare 210 meals in total and be off by five each day? Show one way.",
    answer: "Make 100 meals on day one and 110 on day two. You are five short, then five over. The mean absolute error falls from 15 to 5 while the total stays at 210.",
    reset: "Restore the original forecasts",
  },
  ar: {
    intro: "مثال افتراضي. نحتاج إلى 105 وجبات كل يوم. يُعِدّ المطبخ العدد الذي تتوقعه لذلك اليوم بالضبط. لا يمكن نقل الوجبات من يوم إلى آخر.",
    days: ["توقّع اليوم الأول", "توقّع اليوم الثاني"],
    over: "فائض", under: "نقص", exact: "تطابق تام",
    total: "مجموع الوجبات المُعدّة", need: "المطلوب", mean: "متوسط الخطأ المطلق في اليوم",
    cancel: "المجموع صحيح، لكن الفائض في أحد اليومين يخفي نقصًا في اليوم الآخر.",
    perfect: "طابق التوقعان الطلب تمامًا. لا فائض ولا نقص.",
    hint: "الخطأ المطلق في كل يوم هو المسافة بين التوقع والطلب. نجمع المسافتين ونقسم الناتج على اثنين.",
    question: "هل يمكن إعداد 210 وجبات في المجموع مع خطأ قدره خمس وجبات كل يوم؟ اعرض مثالًا.",
    answer: "أعدّ 100 وجبة في اليوم الأول و110 في الثاني. تنقص خمس وجبات ثم تفيض خمس. ينخفض متوسط الخطأ المطلق من 15 إلى 5 ويبقى المجموع 210.",
    reset: "استعادة التوقعين الأصليين",
  },
  ru: {
    intro: "Учебный пример. Каждый день нужно 105 порций. Кухня готовит ровно столько, сколько вы указали в прогнозе на этот день. Оставить порции на другой день нельзя.",
    days: ["Прогноз на первый день", "Прогноз на второй день"],
    over: "Избыток", under: "Нехватка", exact: "Точное совпадение",
    total: "Всего приготовлено порций", need: "нужно", mean: "Средняя абсолютная ошибка за день",
    cancel: "Сумма верна, но избыток в один день скрывает нехватку в другой.",
    perfect: "Оба прогноза точны. Нет ни избытка, ни нехватки.",
    hint: "Найдите расстояние между прогнозом и спросом на числовой прямой для каждого дня. Сложите оба расстояния и разделите на два.",
    question: "Можно ли приготовить всего 210 порций и каждый день ошибаться на пять порций? Показать пример.",
    answer: "Приготовьте 100 порций в первый день и 110 во второй. Сначала пяти порций не хватит, потом пять останутся. Средняя абсолютная ошибка снизится с 15 до 5 при той же сумме 210.",
    reset: "Вернуть исходные прогнозы",
  },
} satisfies Record<Locale, object>;

const demand = 105;
const initial = [120, 90] as const;
const options = Array.from({ length: 13 }, (_, index) => 75 + 5 * index);

export function mealErrors(first: number, second: number) {
  const differences = [first - demand, second - demand];
  const total = first + second;
  const mean = (Math.abs(differences[0]) + Math.abs(differences[1])) / 2;
  return { differences, total, mean, cancels: total === demand * 2 && mean > 0 };
}

export function MealForecast({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [first, setFirst] = useState<number>(initial[0]);
  const [second, setSecond] = useState<number>(initial[1]);
  const { differences, total, mean, cancels } = mealErrors(first, second);
  return <section className={styles.lab} id="meal-forecast" aria-labelledby="meal-forecast-title" tabIndex={-1}>
    <h2 id="meal-forecast-title">{mealForecastTitle[locale]}</h2>
    <p>{t.intro}</p>
    <div className={styles.days}>
      {t.days.map((day, i) => <label key={day}>{day}
        <select value={i === 0 ? first : second}
          onChange={e => (i === 0 ? setFirst : setSecond)(Number(e.target.value))}>
          {options.map(n => <option key={n}>{n}</option>)}
        </select>
      </label>)}
    </div>
    <output aria-live="polite" aria-atomic="true">
      {differences.map((d, i) => <span key={i}>{t.days[i]} · {d > 0 ? t.over : d < 0 ? t.under : t.exact} <bdi>{Math.abs(d)}</bdi></span>)}
      <span>{t.total} <bdi>{total}</bdi> · {t.need} <bdi>{2 * demand}</bdi></span>
      <strong>{t.mean} · <bdi>{mean.toLocaleString(locale)}</bdi></strong>
      {mean === 0 ? <p>{t.perfect}</p> : cancels && <p>{t.cancel}</p>}
    </output>
    <p>{t.hint}</p>
    <details><summary>{t.question}</summary><p>{t.answer}</p></details>
    <button type="button" onClick={() => { setFirst(initial[0]); setSecond(initial[1]); }}>{t.reset}</button>
  </section>;
}
