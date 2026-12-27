"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";
import choices from "./AudienceLab.module.css";
import chart from "./EnergyShift.module.css";

const words = {
  he: {
    title: "צריכת חשמל לפי שעה · מתי כדאי להפעיל את המכונה?",
    setup: "במפעל דמיוני מכונה צורכת 4 קוט״ש בשעה אחת. בשאר הזמן היא כבויה. הצריכה בלעדיה בשלוש השעות היא 8, 10 ו־6 קוט״ש, לפי הסדר.",
    task: "נחשו מתי כדאי להפעיל אותה כדי שהצריכה בשעה העמוסה ביותר תהיה קטנה ככל האפשר. נסו את שלוש האפשרויות.",
    pick: "בחרו שעת התחלה", hour: "שעה", base: "ללא המכונה", combined: "כולל המכונה",
    unit: "צריכת החשמל בקוט״ש", peak: "הצריכה בשעה העמוסה ביותר", total: "סך הצריכה בשלוש השעות",
    best: "שתי שעות חולקות את השיא הנמוך ביותר.", try: "בדקו מה קורה כשהמכונה פועלת בשעה שבה שאר המפעל צורך הכי מעט.",
    reveal: "איך בודקים את התוצאה?",
    why: "בהפעלה בשעה 10:00 מוסיפים 4 ל־6. הצריכה בשעה האחרונה עולה ל־10 ומשתווה לשעה האמצעית. אי אפשר לרדת משיא של 10 כי זו כבר הצריכה בשעה האמצעית בלי המכונה. הסך נשאר 28 קוט״ש בכל תכנית.",
  },
  en: {
    title: "Hourly electricity use · When should the machine run?",
    setup: "At a fictional factory, a machine uses 4 kWh in one hour and stays off otherwise. Without it, the factory uses 8, 10 and 6 kWh in three consecutive hours.",
    task: "Predict which start time makes the largest hourly reading as small as possible. Try all three schedules.",
    pick: "Choose a start time", hour: "Hour", base: "Without machine", combined: "With machine",
    unit: "Electricity use in kWh", peak: "Highest hourly use", total: "Three-hour total",
    best: "Two hours share the lowest possible peak.", try: "Try running the machine when the rest of the factory uses the least electricity.",
    reveal: "How can you check the result?",
    why: "Starting at 10:00 adds 4 to 6. The final hour reaches 10, tying the middle hour. The peak cannot fall below 10 because the middle hour already uses that much without the machine. Every schedule totals 28 kWh.",
  },
  ar: {
    title: "استهلاك الكهرباء بالساعة · متى نشغّل الآلة؟",
    setup: "في مصنع خيالي تعمل آلة ساعة واحدة وتستهلك 4 كيلوواط ساعة، وتبقى متوقفة بقية الوقت. يستهلك المصنع من دونها 8 ثم 10 ثم 6 كيلوواط ساعة في ثلاث ساعات متتالية.",
    task: "توقّع أيّ وقت بدء يجعل أعلى استهلاك خلال ساعة أقلّ ما يمكن. جرّب المواعيد الثلاثة.",
    pick: "اختر وقت البدء", hour: "الساعة", base: "من دون الآلة", combined: "مع الآلة",
    unit: "استهلاك الكهرباء بالكيلوواط ساعة", peak: "أعلى استهلاك خلال ساعة", total: "مجموع الساعات الثلاث",
    best: "تتساوى ساعتان عند أدنى ذروة ممكنة.", try: "جرّب تشغيل الآلة حين يكون استهلاك بقية المصنع في أدنى مستوياته.",
    reveal: "كيف تتحقّق من النتيجة؟",
    why: "عند البدء في 10:00 نضيف 4 إلى 6. يصل الاستهلاك في الساعة الأخيرة إلى 10، فيساوي استهلاك الساعة الوسطى. لا يمكن خفض الذروة عن 10 لأن المصنع يستهلك هذه الكمية في الساعة الوسطى حتى من دون الآلة. يبقى المجموع 28 كيلوواط ساعة في كل خطة.",
  },
  ru: {
    title: "Расход электроэнергии по часам · Когда включить станок?",
    setup: "На условном заводе станок работает один час и расходует 4 кВт·ч. Всё остальное время он выключен. Без него за три часа подряд завод расходует 8, 10 и 6 кВт·ч соответственно.",
    task: "Предскажите, когда включить станок, чтобы самый высокий часовой расход был как можно меньше. Проверьте все три варианта.",
    pick: "Выберите время запуска", hour: "Час", base: "Без станка", combined: "Со станком",
    unit: "Расход в кВт·ч", peak: "Наибольший расход за час", total: "Всего за три часа",
    best: "Два часа делят минимально возможный пик.", try: "Попробуйте включить станок в час, когда остальная часть завода расходует меньше всего энергии.",
    reveal: "Как проверить результат?",
    why: "При запуске в 10:00 к 6 прибавляется 4. За последний час расход составит 10, как и за второй. Пик не может быть ниже 10, ведь столько завод расходует за второй час даже без станка. Общий расход всегда равен 28 кВт·ч.",
  },
};

const hours = ["08:00", "09:00", "10:00", "11:00"];
const baseline = [8, 10, 6];

export function EnergyShift({ locale }: { locale: Locale }) {
  const t = words[locale];
  const [slot, setSlot] = useState(1);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const readings = baseline.map((value, i) => value + (i === slot ? 4 : 0));
  const peak = Math.max(...readings);
  return <section id="energy-shift" className={styles.lab} aria-labelledby="energy-title">
    <h2 id="energy-title">{t.title}</h2>
    <p>{t.setup}</p>
    <p>{t.task}</p>
    <fieldset className={choices.scenarios} disabled={!ready}>
      <legend>{t.pick}</legend>
      {baseline.map((_, i) => <label key={i}>
        <input name="energy-start" type="radio" checked={i === slot} onChange={() => setSlot(i)} />
        <bdi dir="ltr">{hours[i]}</bdi>
      </label>)}
    </fieldset>
    <table className={chart.readings}>
      <caption>{t.unit}</caption>
      <thead><tr><th scope="col">{t.hour}</th><th scope="col">{t.base}</th><th scope="col">{t.combined}</th></tr></thead>
      <tbody>{readings.map((value, i) => <tr key={i}>
        <th scope="row"><bdi dir="ltr">{hours[i]}–<wbr />{hours[i+1]}</bdi></th>
        <td>{baseline[i]}</td>
        <td>{value === peak ? <strong>{value}</strong> : value}</td>
      </tr>)}</tbody>
    </table>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.peak}<bdi>{peak}</bdi></span>
      <span>{t.total}<bdi>{readings.reduce((a,b) => a+b, 0)}</bdi></span>
      <span>{peak === Math.max(...baseline) ? t.best : t.try}</span>
    </output>
    <details><summary>{t.reveal}</summary><p>{t.why}</p></details>
  </section>;
}
