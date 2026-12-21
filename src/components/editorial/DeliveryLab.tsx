"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "האם הספק המהיר יותר גם עומד בזמנים?",
    intro: "בית ספר הזמין ציוד חמש פעמים מכל אחד משני ספקים. המספרים מציינים כמה ימים ארכה כל אספקה. המצאנו את הנתונים לתרגיל הזה. אין כאן מדידות של המיזם בוויסקונסין.",
    rule: "למציאת הממוצע מחברים את זמני המשלוחים ומחלקים בחמש. לחישוב אחוז המשלוחים שהגיעו בזמן סופרים את אלה שהגיעו עד המועד שנקבע, כולל היום האחרון. כל משלוח הוא חמישית מההזמנות של אותו ספק.",
    task: "התחילו במועד של חמישה ימים ובמשלוח אחרון של שבעה ימים אצל ספק ב. איזה ספק עדיף אם רוצים לקצר את ההמתנה בממוצע? במי תבחרו אם חשוב יותר לקבל ציוד עד יום האירוע?",
    deadline: "מועד אחרון בימים", last: "משך המשלוח החמישי של ספק ב בימים",
    first: "ספק א", second: "ספק ב", mean: "ממוצע בימים", rate: "הגיעו בזמן",
    challenge: "שנו רק את המועד לשישה ימים. אחר כך החזירו אותו לחמישה והאריכו את המשלוח החמישי של ספק ב ל־12 ימים. מה משתווה בכל ניסוי?",
    reveal: "השוו את התשובות", solution: "בהתחלה הממוצע של ספק ב נמוך ביום אחד. אבל אצל ספק א ארבעה משלוחים הגיעו בזמן ואצל ספק ב רק שלושה. לקראת האירוע יש יתרון לספק א לפי המדגם.",
    change: "עד היום השישי שני הספקים מסרו ארבע מתוך חמש הזמנות. הממוצעים לא השתנו. בניסוי השני סכום הימים של ספק ב עולה ל־25, ולכן הממוצעים שווים. המשלוח שהתארך כבר איחר, ולכן אחוז העמידה במועד של חמישה ימים לא השתנה.",
    caution: "חמש הזמנות אינן מבטיחות מה יקרה בהזמנה הבאה. אילו נתונים נוספים כדאי לאסוף לפני שחותמים על חוזה?",
  },
  en: {
    heading: "Does the faster supplier deliver on time more often?",
    intro: "A school ordered supplies five times from each of two suppliers. Each number shows how many days one delivery took. These are invented classroom data. The Wisconsin project did not report these measurements.",
    rule: "For the mean, add the delivery times and divide by five. For the on-time percentage, count deliveries that arrived on or before the deadline. Each delivery accounts for one fifth of that supplier’s orders.",
    task: "Start with a five-day deadline and seven days for supplier B’s last delivery. Who offers the shorter average wait? Who would you choose if getting materials by the day of an event mattered more?",
    deadline: "Deadline in days", last: "Days for B’s fifth delivery",
    first: "Supplier A", second: "Supplier B", mean: "Mean in days", rate: "On time",
    challenge: "Change only the deadline to six days. Then reset it to five and extend B’s fifth delivery to 12 days. Which measure becomes equal in each experiment?",
    reveal: "Compare your answers", solution: "At first B averages one day less. But A delivered four orders on time and B only three. For the event, this sample favors A.",
    change: "By day six both suppliers had delivered four of five orders. Their means stayed the same. In the second experiment B’s total rises to 25 days, so the means match. That delivery was already late, so the share meeting the five-day deadline stays the same.",
    caution: "Five orders cannot guarantee the next delivery. What other evidence would you collect before signing a contract?",
  },
  ar: {
    heading: "هل يسلّم المورّد الأسرع في الموعد أكثر من غيره؟",
    intro: "طلبت مدرسة لوازم خمس مرات من كلّ مورّد من مورّدين اثنين. يمثّل كل رقم عدد الأيام التي استغرقتها إحدى الشحنات. افترضنا هذه البيانات للتمرين، ولم نأخذها من مشروع ويسكونسن.",
    rule: "لحساب المتوسط نجمع مدد التسليم ونقسم المجموع على خمسة. ولحساب النسبة المئوية للشحنات التي وصلت في الموعد نعدّ ما وصل قبل المهلة أو في يومها الأخير. تمثّل كل شحنة خُمس طلبات المورّد.",
    task: "ابدؤوا بمهلة خمسة أيام وسبعة أيام لشحنة المورّد ب الأخيرة. من يوفّر وقت انتظار أقصر في المتوسط؟ من تختارون إذا كان الأهم وصول اللوازم في موعد الفعالية؟",
    deadline: "المهلة بالأيام", last: "مدة الشحنة الخامسة للمورّد ب بالأيام",
    first: "المورّد أ", second: "المورّد ب", mean: "المتوسط بالأيام", rate: "وصلت في الموعد",
    challenge: "غيّروا المهلة وحدها إلى ستة أيام. ثم أعيدوها إلى خمسة ومدّدوا زمن الشحنة الخامسة للمورّد ب إلى 12 يومًا. أيّ مقياس يتساوى في كل تجربة؟",
    reveal: "قارنوا إجاباتكم", solution: "في البداية يقلّ متوسط المورّد ب بيوم واحد. لكن المورّد أ سلّم أربع شحنات في الموعد مقابل ثلاث فقط للمورّد ب. ترجّح هذه العيّنة اختيار أ للفعالية.",
    change: "بحلول اليوم السادس سلّم كلّ منهما أربع شحنات من خمس. لم يتغيّر المتوسطان. في التجربة الثانية ارتفع مجموع أيام المورّد ب إلى 25 يومًا فتساوى المتوسطان. كانت الشحنة متأخرة أصلًا فلم تتغيّر نسبة الشحنات التي وصلت خلال خمسة أيام.",
    caution: "لا تضمن خمس طلبات موعد وصول الطلب التالي. ما البيانات الإضافية التي تجمعونها قبل توقيع عقد؟",
  },
  ru: {
    heading: "Всегда ли более быстрый поставщик чаще успевает в срок?",
    intro: "Школа сделала по пять заказов у двух поставщиков. Каждое число показывает, сколько дней заняла доставка одного заказа. Данные придуманы для занятия. Это не результаты проекта в Висконсине.",
    rule: "Чтобы найти среднее, сложите сроки доставки и разделите на пять. Для расчёта процента доставок в срок посчитайте заказы, которые пришли до указанного дня или в этот день. Каждый заказ составляет пятую часть заказов у данного поставщика.",
    task: "Начните со срока в пять дней. Последний заказ у поставщика Б шёл семь дней. У кого среднее время ожидания меньше? Кого вы выберете, если важнее получить материалы к школьному празднику?",
    deadline: "Срок в днях", last: "Сколько дней шёл пятый заказ у Б",
    first: "Поставщик А", second: "Поставщик Б", mean: "Среднее в днях", rate: "Доставлено в срок",
    challenge: "Измените только срок на шесть дней. Затем верните пять дней и увеличьте время доставки пятого заказа у Б до 12 дней. Какой показатель сравнялся в каждом опыте?",
    reveal: "Сравнить ответы", solution: "Сначала у Б среднее время на день меньше. Зато А доставил в срок четыре заказа, а Б только три. Если готовимся к празднику, по этим данным стоит выбрать А.",
    change: "К шестому дню оба поставщика доставили по четыре заказа из пяти. Средние значения не изменились. Во втором опыте сумма для Б выросла до 25 дней, и средние значения сравнялись. Пятый заказ и раньше опаздывал, поэтому доля заказов, доставленных за пять дней или быстрее, осталась прежней.",
    caution: "По пяти заказам нельзя гарантировать срок следующей доставки. Какие ещё сведения стоит собрать до подписания договора?",
  },
};

export function DeliveryLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  const [deadline, setDeadline] = useState(5);
  const [last, setLast] = useState(7);
  useEffect(() => setReady(true), []);
  function results(name: string, times: number[]) {
    const total = times.reduce((a, b) => a + b, 0);
    const onTime = times.filter(days => days <= deadline).length;
    const mean = (total / times.length).toLocaleString(locale, {numberingSystem:"latn"});
    return <>
      <span className={styles.series}>{name}<bdi dir="ltr">{times.join(" · ")}</bdi></span>
      <span>{t.mean}<bdi dir="ltr">{total} ÷ {times.length} = {mean}</bdi></span>
      <span className={styles.rate}>{t.rate}<bdi dir="ltr">{onTime}/{times.length} = {onTime * 100 / times.length}%</bdi></span>
    </>;
  }
  return <section id="delivery-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.rule}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      <label>{t.deadline}
        <select id={id+"-deadline"} disabled={!ready} value={deadline} onChange={e => setDeadline(Number(e.target.value))}>
          {[2,3,4,5,6,7,8].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.last}
        <select id={id+"-last"} disabled={!ready} value={last} onChange={e => setLast(Number(e.target.value))}>
          {[5,6,7,8,9,10,11,12].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
    </div>
    <output htmlFor={id+"-deadline "+id+"-last"} aria-live="polite" aria-atomic="true">
      {results(t.first, [3,4,5,5,8])}
      {results(t.second, [2,2,3,6,last])}
    </output>
    <p>{t.challenge}</p>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.solution}</p>
      <bdi dir="ltr">4/5 − 3/5 = 1/5</bdi>
      <p>{t.change}</p>
      <bdi dir="ltr">(2 + 2 + 3 + 6 + 12) ÷ 5 = 5</bdi>
      <p>{t.caution}</p>
    </details>
  </section>;
}
