"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import choices from "./AudienceLab.module.css";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    title: "מתי יש זמן לפגישה בספרייה?",
    setup: "זהו תרגיל עם שעות דמיוניות. בלידס יש לבדוק בנפרד את שעות הבניין ואת זמינות שירותי הלמידה.",
    task: "בספרייה שבדוגמה דרושות לכם 45 דקות רצופות עם יועצת. בחרו מתי תוכלו להגיע ולשהות במקום. לפני הבחירה נסו לנחש אם הזמן יספיק.",
    building: "הבניין פתוח", desk: "היועצת זמינה", visit: "מתי תוכלו להיות בספרייה?",
    start: "תחילת החפיפה", end: "סוף החפיפה", minutes: "דקות משותפות",
    fits: "אפשר לקיים את הפגישה במלואה.", short: "יש זמן משותף, אבל הוא קצר מדי לפגישה.", none: "אתם מגיעים בדיוק כשהייעוץ מסתיים. אין זמן משותף.",
    question: "איך מוצאים את הזמן המשותף?",
    explanation: "מתחילים בשעת ההתחלה המאוחרת ביותר ומסיימים בשעת הסיום המוקדמת ביותר. אם מגיעים ב־11:20, נשארות רק 40 דקות עד הצהריים. הקדמת ההגעה בחמש דקות תאפשר פגישה מלאה. בדקו גם אם צריך להזמין תור.",
  },
  en: {
    title: "Can you fit in a library appointment?",
    setup: "These hours are fictional. For a visit to Leeds, check the building hours and the availability of study support separately.",
    task: "At the example library you need 45 uninterrupted minutes with an adviser. Predict which visits allow a full appointment, then try each one.",
    building: "Building open", desk: "Adviser available", visit: "When can you be at the library?",
    start: "Overlap starts", end: "Overlap ends", minutes: "Minutes in common",
    fits: "There is time for the full appointment.", short: "The schedules overlap, but the visit is too short for the appointment.", none: "You arrive just as advice hours end. There are no minutes in common.",
    question: "How do you find the time in common?",
    explanation: "Take the latest start and the earliest finish. Arriving at 11:20 leaves only 40 minutes before noon. Arriving five minutes earlier would allow the full appointment. Check whether you need to book ahead, too.",
  },
  ar: {
    title: "هل يتّسع الوقت لجلسة إرشاد في المكتبة؟",
    setup: "هذه الساعات افتراضية للتدريب. عند زيارة مكتبة ليدز تحقّق من ساعات فتح المبنى ومواعيد الدعم الدراسي كلّ على حدة.",
    task: "في مكتبة المثال تحتاج إلى 45 دقيقة متواصلة مع المرشدة. توقّع أيّ الزيارات تسمح بجلسة كاملة ثم جرّب كلّ خيار.",
    building: "ساعات فتح المبنى", desk: "ساعات الإرشاد", visit: "متى يمكنك البقاء في المكتبة؟",
    start: "بداية الوقت المشترك", end: "نهاية الوقت المشترك", minutes: "عدد الدقائق المشتركة",
    fits: "الوقت يكفي لجلسة كاملة.", short: "هناك وقت مشترك لكنه لا يكفي للجلسة.", none: "تصل لحظة انتهاء ساعات الإرشاد. لا توجد دقائق مشتركة.",
    question: "كيف نحسب الوقت المشترك؟",
    explanation: "نختار آخر وقت للبدء وأوّل وقت للانتهاء. إذا وصلت الساعة 11:20 فستبقى 40 دقيقة فقط حتى الظهر. الوصول قبل ذلك بخمس دقائق يتيح جلسة كاملة. تحقّق أيضًا من ضرورة الحجز المسبق.",
  },
  ru: {
    title: "Хватит ли времени на консультацию в библиотеке?",
    setup: "Часы работы в задаче вымышлены. Перед визитом в библиотеку Лидса проверьте отдельно расписание библиотеки и часы консультаций.",
    task: "Вам нужно 45 минут подряд с консультантом. Сначала предположите, в какие из предложенных промежутков можно провести всю встречу. Затем проверьте каждый вариант.",
    building: "Библиотека открыта", desk: "Консультант на месте", visit: "Когда вы можете быть в библиотеке?",
    start: "Начало общего времени", end: "Конец общего времени", minutes: "Общее время в минутах",
    fits: "Времени на полную консультацию хватит.", short: "Общее время есть, но его мало для полной встречи.", none: "Вы приходите ровно в конце приёма. Общего времени нет.",
    question: "Как найти общее время?",
    explanation: "Выберите самое позднее начало и самый ранний конец. Если прийти в 11:20, до полудня останется всего 40 минут. Если прийти на пять минут раньше, времени хватит. Уточните также, нужна ли предварительная запись.",
  },
};

const clock = (minute: number) =>
  [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, "0")).join(":");
const visits = [[600, 690], [680, 760], [720, 780], [570, 840]] as const;
const building = [540, 840] as const;
const advice = [630, 720] as const;
const range = ([from, to]: readonly [number, number]) => <bdi dir="ltr">{clock(from)}–{clock(to)}</bdi>;

export function StudyWindowLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [choice, setChoice] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [arrival, departure] = visits[choice];
  const start = Math.max(arrival, building[0], advice[0]);
  const end = Math.min(departure, building[1], advice[1]);
  const minutes = Math.max(0, end - start);
  return (
    <section className={styles.lab} id="study-window-lab">
      <h2>{t.title}</h2>
      <p>{t.setup}</p>
      <p>{t.task}</p>
      <ul>
        <li>{t.building} {range(building)}</li>
        <li>{t.desk} {range(advice)}</li>
      </ul>
      <fieldset className={choices.scenarios} disabled={!ready}>
        <legend>{t.visit}</legend>
        {visits.map((visit, i) => (
          <label key={i}>
            <input type="radio" name="study-window" value={i} checked={choice === i} onChange={() => setChoice(i)} />
            <span>{range(visit)}</span>
          </label>
        ))}
      </fieldset>
      <output aria-live="polite" aria-atomic="true">
        <span>{t.start}<bdi dir="ltr">{minutes ? clock(start) : "—"}</bdi></span>
        <span>{t.end}<bdi dir="ltr">{minutes ? clock(end) : "—"}</bdi></span>
        <span>{t.minutes}<bdi dir="ltr">{minutes}</bdi></span>
        <span>{minutes >= 45 ? t.fits : minutes ? t.short : t.none}</span>
      </output>
      <details><summary>{t.question}</summary><p>{t.explanation}</p></details>
    </section>
  );
}
