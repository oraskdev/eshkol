"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "היכן שיעור ההשלמה גבוה יותר?",
    intro: "תרגיל לכיתות ז׳–ט׳. אלה נתונים דמיוניים על בקשות לכרטיס ספרייה. המחקר שבכתבה עדיין לא הציג תוצאות. אין צורך בפרטים אישיים.",
    task: "בחרו כמה בקשות התקבלו בכל סניף ביום הראשון. עד סוף ימים 1, 3 ו־7 הושלמו בסניף א׳ 2, 6 ו־10 בקשות בהתאמה ובסניף ב׳ 4, 8 ו־20. המספרים מצטברים. השוו את אותו יום בשני הסניפים.",
    sources: ["בקשות בסניף א׳", "בקשות בסניף ב׳", "עד סוף יום"],
    labels: ["שיעור בסניף א׳", "שיעור בסניף ב׳", "הפער בנקודות אחוז (א׳ פחות ב׳)"],
    reveal: "דוגמה פתורה · מי מוביל ביום השלישי?",
    steps: [
      "בסניף א׳ הושלמו 6 מתוך 20 בקשות. נחלק 6 ב־20 ונכפיל ב־100. קיבלנו 30%.",
      "בסניף ב׳ הושלמו 8 מתוך 40 בקשות, כלומר 20%. בסניף א׳ הושלמו פחות בקשות, אבל שיעור ההשלמה גבוה ב־10 נקודות אחוז.",
      "עברו ליום השביעי בלי לשנות את מספר הבקשות. 10 מתוך 20 ו־20 מתוך 40 הן שתי דרכים לקבל 50%. הפער נעלם.",
    ],
    final: "האם פער זמני מוכיח שסניף אחד יעיל יותר? נסו לנסח כותרת שמציינת את מועד המדידה, והציעו כיצד לבדוק אם סוגי הבקשות שונים.",
  },
  en: {
    heading: "Which branch has the higher completion rate?",
    intro: "A grades 7–9 exercise with invented library card applications. The research described in the report has yet to present findings. No personal details are needed.",
    task: "Set the applications received at each branch on day one. By the end of days 1, 3 and 7, branch A had completed 2, 6 and 10 applications respectively. Branch B had completed 4, 8 and 20. These are running totals. Compare both branches on the same day.",
    sources: ["Applications at A", "Applications at B", "Through day"],
    labels: ["Completion rate at A", "Completion rate at B", "Gap in percentage points (A minus B)"],
    reveal: "Worked example · Who leads on day three?",
    steps: [
      "A completed 6 of 20 applications. Divide 6 by 20 and multiply by 100 to get 30%.",
      "B completed 8 of 40, or 20%. A completed fewer applications but its rate was 10 percentage points higher.",
      "Switch to day seven with the same starting totals. Both 10 out of 20 and 20 out of 40 give 50%. The gap has disappeared.",
    ],
    final: "Does a temporary lead prove that one branch is more efficient? Write a headline that names the observation day. How could you check whether the branches handled different kinds of applications?",
  },
  ar: {
    heading: "أيّ فرع لديه نسبة إنجاز أعلى؟",
    intro: "تمرين للصفوف من السابع إلى التاسع ببيانات خيالية عن طلبات بطاقات مكتبة. لم تُعرض نتائج البحث الوارد في الخبر بعد. لا حاجة إلى أي معلومات شخصية.",
    task: "اختاروا عدد الطلبات التي تلقّاها كل فرع في اليوم الأول. بحلول نهاية الأيام 1 و3 و7 أنجز الفرع أ طلبين ثم 6 ثم 10 طلبات، وأنجز الفرع ب 4 ثم 8 ثم 20 طلبًا. الأعداد تراكمية. قارنوا الفرعين في اليوم نفسه.",
    sources: ["طلبات الفرع أ", "طلبات الفرع ب", "حتى نهاية اليوم"],
    labels: ["نسبة الإنجاز في أ", "نسبة الإنجاز في ب", "الفرق بالنقاط المئوية (أ ناقص ب)"],
    reveal: "مثال محلول · من يتقدم في اليوم الثالث؟",
    steps: [
      "أنجز الفرع أ 6 من أصل 20 طلبًا. نقسم 6 على 20 ونضرب في 100 فنحصل على 30%.",
      "أنجز الفرع ب 8 من أصل 40 طلبًا، أي 20%. أنجز أ عددًا أقل من الطلبات، لكن نسبته أعلى بعشر نقاط مئوية.",
      "انتقلوا إلى اليوم السابع مع إبقاء عدد الطلبات الأصلي. إنجاز 10 من 20 أو 20 من 40 يعطي النسبة نفسها وهي 50%. اختفى الفرق.",
    ],
    final: "هل يثبت تقدّم مؤقت أن أحد الفرعين أكثر كفاءة؟ اكتبوا عنوانًا يذكر يوم القياس. كيف تتحققون من احتمال اختلاف أنواع الطلبات بين الفرعين؟",
  },
  ru: {
    heading: "В каком филиале выше доля обработанных заявок?",
    intro: "Задание для 7–9 классов с вымышленными данными о заявках на читательские билеты. В сообщении об исследовании ещё нет результатов. Личные данные не нужны.",
    task: "Выберите число заявок, поступивших в каждый филиал в первый день. К концу первого, третьего и седьмого дня филиал А обработал соответственно 2, 6 и 10 заявок, а филиал Б — 4, 8 и 20. В каждом числе уже учтены предыдущие дни. Сравните филиалы на одну и ту же дату.",
    sources: ["Заявки в А", "Заявки в Б", "К концу дня"],
    labels: ["Доля в А", "Доля в Б", "Разница в процентных пунктах (А минус Б)"],
    reveal: "Разбор примера · Кто впереди на третий день?",
    steps: [
      "Филиал А обработал 6 из 20 заявок. Делим 6 на 20 и умножаем на 100. Получаем 30%.",
      "Филиал Б обработал 8 из 40 заявок, то есть 20%. Филиал А обработал меньше заявок, но его доля выше на 10 процентных пунктов.",
      "Перейдите к седьмому дню, сохранив исходное число заявок. И 10 из 20, и 20 из 40 дают 50%. Разница исчезла.",
    ],
    final: "Доказывает ли временное преимущество, что один филиал работает эффективнее? Напишите заголовок с указанием дня сравнения. Как проверить, различались ли типы заявок?",
  },
};

const choices = [[10, 20, 40], [20, 40, 50], [1, 3, 7]];
const completed = [[2, 4], [6, 8], [10, 20]];

export function RateLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [inputs, setInputs] = useState([20, 40, 3]);
  const [a, b, day] = inputs;
  const [doneA, doneB] = completed[choices[2].indexOf(day)];
  const rateA = 100 * doneA / a;
  const rateB = 100 * doneB / b;
  const results = [doneA+" / "+a+" = "+rateA+"%", doneB+" / "+b+" = "+rateB+"%", String(rateA - rateB)];
  return <section id="rate-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      {t.sources.map((label, index) => <label key={label}>{label}
        <select id={id+"-"+index} disabled={!ready} value={inputs[index]} onChange={e => {
          const value = Number(e.target.value);
          setInputs(previous => previous.map((v, i) => i === index ? value : v));
        }}>
          {choices[index].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>)}
    </div>
    <output htmlFor={inputs.map((_, i) => id+"-"+i).join(" ")} aria-live="polite" aria-atomic="true">
      {results.map((result, i) => <span key={t.labels[i]}>{t.labels[i]}<bdi dir="ltr">{result}</bdi></span>)}
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{t.final}</p>
    </details>
  </section>;
}
