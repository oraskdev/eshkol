"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";
import dial from "./ExposureLab.module.css";

const words = {
  he: {
    title: "זמן חשיפה ממוצע · מה הגבול לתמונה האחרונה?",
    setup: "בתרגיל דמיוני צילמנו 100 תמונות. ב־99 מהן התריס היה פתוח 4 אלפיות השנייה בכל פעם. אלה נתוני תרגול בלבד. חצי שנייה היא 500 אלפיות השנייה.",
    task: "מצאו את זמן החשיפה השלם הארוך ביותר לתמונה האחרונה שעדיין משאיר את הממוצע מתחת ל־5 אלפיות השנייה.",
    label: "חשיפה אחרונה באלפיות השנייה", jump: "ערכים לדוגמה", total: "זמן כולל", mean: "ממוצע לתמונה",
    less: "הממוצע קטן מ־5. נסו חשיפה ארוכה יותר.", exact: "הממוצע הוא בדיוק 5. צריך לרדת מתחת ל־5.", more: "הממוצע גדול מ־5. קצרו את החשיפה.",
    solved: "נכון! עוד אלפית שנייה אחת תביא את הממוצע בדיוק ל־5.",
    why: "למה השוויון משנה?", explain: "99 התמונות הראשונות תופסות יחד 396 אלפיות השנייה. נותרו 104 עד 500. כדי להישאר מתחת לגבול אפשר להוסיף לכל היותר 103 אלפיות שלמות. ממוצע נמוך מ־5 אינו מחייב שכל חשיפה תהיה קצרה מ־5.",
  },
  en: {
    title: "Mean exposure time · How long can the last shot take?",
    setup: "Imagine 100 photos. The shutter stayed open for 4 milliseconds on each of the first 99 shots. These are practice numbers. Half a second is 500 milliseconds.",
    task: "Find the longest last exposure in whole milliseconds that keeps the mean below 5 milliseconds per photo.",
    label: "Last exposure in milliseconds", jump: "Try a value", total: "Total time", mean: "Mean per photo",
    less: "The mean is below 5. Try a longer exposure.", exact: "The mean is exactly 5. It must be less than 5.", more: "The mean exceeds 5. Shorten the exposure.",
    solved: "Yes! One more millisecond would bring the mean to exactly 5.",
    why: "Why does equality matter?", explain: "The first 99 shots use 396 milliseconds, leaving 104 to reach 500. To stay strictly below the limit, you can add at most 103 whole milliseconds. A mean below 5 does not require every exposure to be shorter than 5.",
  },
  ar: {
    title: "متوسط زمن التعريض · كم يمكن أن يستغرق التقاط الصورة الأخيرة؟",
    setup: "تخيّل أننا التقطنا 100 صورة. بقي الغالق مفتوحًا لمدة 4 ميلي ثوانٍ لكل صورة من الصور الـ99 الأولى. هذه أرقام افتراضية للتدريب. نصف ثانية يساوي 500 ميلي ثانية.",
    task: "أوجد أطول زمن تعريض للصورة الأخيرة بعدد صحيح من الميلي ثواني بحيث يبقى المتوسط أقل من 5 ميلي ثوانٍ للصورة الواحدة.",
    label: "زمن التعريض الأخير بالميلي ثانية", jump: "جرّب قيمة", total: "الزمن الإجمالي", mean: "متوسط الزمن للصورة",
    less: "المتوسط أقل من 5. جرّب زمنًا أطول.", exact: "المتوسط يساوي 5 تمامًا. المطلوب أقل من 5.", more: "المتوسط أكبر من 5. قلّل زمن التعريض.",
    solved: "صحيح! إضافة ميلي ثانية واحدة تجعل المتوسط يساوي 5 تمامًا.",
    why: "لماذا تهمّنا حالة التساوي؟", explain: "استغرقت الصور الـ99 الأولى معًا 396 ميلي ثانية. نحتاج إلى 104 لنصل إلى 500. لكي نبقى دون هذا الحد يمكننا إضافة 103 ميلي ثوانٍ كاملة على الأكثر. حتى لو كان المتوسط أقل من 5، يمكن أن يتجاوز زمن إحدى الصور 5.",
  },
  ru: {
    title: "Средняя выдержка · Сколько времени остаётся на последний кадр?",
    setup: "Представьте серию из 100 снимков. На каждом из первых 99 кадров затвор был открыт 4 миллисекунды. Это условные данные для упражнения. Полсекунды равны 500 миллисекундам.",
    task: "Найдите наибольшую выдержку последнего кадра в целых миллисекундах, при которой среднее время на снимок меньше 5 миллисекунд.",
    label: "Последняя выдержка в миллисекундах", jump: "Примеры значений", total: "Общее время", mean: "Среднее на кадр",
    less: "Среднее меньше 5. Увеличьте выдержку.", exact: "Среднее равно 5. По условию оно должно быть меньше 5.", more: "Среднее больше 5. Уменьшите выдержку.",
    solved: "Верно! Ещё одна миллисекунда, и среднее станет ровно 5.",
    why: "Почему равенство не подходит?", explain: "На первые 99 кадров ушло 396 миллисекунд. До 500 остаётся 104. Чтобы не достичь этой границы, можно добавить максимум 103 целые миллисекунды. Даже если среднее меньше 5, отдельный кадр может занять больше 5 миллисекунд.",
  },
};

export function ExposureLab({ locale }: { locale: Locale }) {
  const t = words[locale];
  const [last, setLast] = useState(6);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const total = 99 * 4 + last;
  const mean = (total / 100).toFixed(2);
  const feedback = total === 499 ? t.solved : total < 500 ? t.less : total === 500 ? t.exact : t.more;
  return <section className={styles.lab} id="exposure-lab" aria-labelledby="exposure-title">
    <h2 id="exposure-title">{t.title}</h2>
    <p>{t.setup}</p>
    <p>{t.task}</p>
    <label htmlFor="last-exposure">{t.label} <bdi>{last}</bdi></label>
    <input className={dial.slider} id="last-exposure" type="range" dir="ltr" min="1" max="120" step="1"
      disabled={!ready} value={last} onChange={e => setLast(e.target.valueAsNumber)} />
    <div role="group" aria-label={t.jump} className={dial.samples}>
      {t.jump}
      {[6, 100, 104, 110].map(n => <button type="button" disabled={!ready} key={n} onClick={() => setLast(n)}>{n}</button>)}
    </div>
    <output htmlFor="last-exposure" aria-live="polite" aria-atomic="true">
      <span>{t.total}<bdi dir="ltr">99 × 4 + {last} = {total} ms</bdi></span>
      <span>{t.mean}<bdi dir="ltr">{total} ÷ 100 = {mean} ms</bdi></span>
      <span>{feedback}</span>
    </output>
    <details><summary>{t.why}</summary><p>{t.explain}</p></details>
  </section>;
}
