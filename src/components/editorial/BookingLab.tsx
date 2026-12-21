"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "כמה אנשים חזרו להזמין חדר לימוד?",
    intro: "בניסוי דמיוני בספרייה, עשרה אנשים הזמינו חדר בפעם הראשונה ביום 1 ועוד עשרה ביום 5. לכל אדם סופרים רק את ההזמנה השנייה. המספרים נועדו לתרגול בלבד.",
    log: "בקבוצה א׳ שניים חזרו אחרי יום אחד, שניים אחרי שלושה ימים, אחד אחרי חמישה ואחד אחרי שבעה. בקבוצה ב׳ שלושה חזרו אחרי חמישה ימים ושניים אחרי שבעה. השאר לא חזרו בשבוע הראשון.",
    task: "בחרו כמה ימים לתת לכל אדם, החל ביום שאחרי ההזמנה הראשונה ועד סוף היום האחרון כולל. ספרו קבוצה רק אם כל התקופה שלה הסתיימה עד מועד הבדיקה. מתי אפשר לומר שאיש לא חזר ומתי פשוט מוקדם מדי לדעת?",
    group: "קבוצה", groups: ["שתי הקבוצות", "א׳ · התחלה ביום 1", "ב׳ · התחלה ביום 5"],
    through: "בדיקה בסוף יום", window: "ימי מעקב לכל אדם", waiting: "עדיין במעקב", count: "חזרו מתוך מי שסיימו מעקב", rate: "שיעור החזרה", pending: "עדיין אין תוצאה",
    reveal: "בדקו שלושה מצבים",
    steps: [
      "בסוף יום 8, במעקב של שבעה ימים, רק קבוצה א׳ סיימה. שישה מתוך עשרה חזרו, כלומר 60%. גם מי שחזר ביום האחרון נכלל.",
      "בחרו רק את קבוצה ב׳ בסוף יום 8. במעקב של שבעה ימים אין עדיין תוצאה. במעקב של שלושה ימים יש תוצאה של 0% כי איש לא חזר בימים 6 עד 8.",
      "בסוף יום 12 שתי הקבוצות סיימו שבעה ימי מעקב. שישה ועוד חמישה הם 11 מתוך 20, כלומר 55%. ספירת כל העשרים כבר ביום 8 הייתה מורידה את השיעור בטעות ל־30%.",
    ],
    final: "לפני ניסוי חדש קבעו מה ייחשב לחזרה. האם שלוש הזמנות נוספות של אותו אדם מעידות על שלושה אנשים שחזרו?",
  },
  en: {
    heading: "How many people booked a study room again?",
    intro: "In a fictional library pilot, ten people first booked a room on day 1 and ten more on day 5. Only the second booking counts as a return. These figures are invented for practice.",
    log: "In group A, two people returned after one day, two after three days, one after five days and one after seven days. In group B, three returned after five days and two after seven days. Nobody else returned in the first week.",
    task: "Choose how many days each person gets, starting the day after their first booking and including the final day. Count a group only once its full follow-up period has ended. When does nobody return, and when is it too early to tell?",
    group: "Group", groups: ["Both groups", "A · Start on day 1", "B · Start on day 5"],
    through: "Check at the end of day", window: "Follow-up days per person", waiting: "Still in follow-up", count: "Returned out of those with full follow-up", rate: "Return rate", pending: "No result yet",
    reveal: "Check three cases",
    steps: [
      "At the end of day 8, only group A has had seven days. Six out of ten returned, or 60%. The person who returned on the last day counts too.",
      "Select only group B on day 8. For seven days of follow-up there is no result yet. For three days the result is 0% because nobody returned on days 6 through 8.",
      "By the end of day 12 both groups have had seven days. Six plus five makes 11 out of 20, or 55%. Counting all twenty on day 8 would have incorrectly lowered the rate to 30%.",
    ],
    final: "Define a return before the next pilot. If one person books three more times, does that mean three people returned?",
  },
  ar: {
    heading: "كم شخصًا حجز غرفة للدراسة مرة أخرى؟",
    intro: "في تجربة خيالية في مكتبة، حجز عشرة أشخاص غرفة لأول مرة في اليوم 1 وعشرة آخرون في اليوم 5. نعتمد الحجز الثاني فقط لقياس العودة. الأرقام من وضعنا للتدريب.",
    log: "في المجموعة أ عاد شخصان بعد يوم واحد، واثنان بعد ثلاثة أيام، وواحد بعد خمسة أيام، وواحد بعد سبعة أيام. في المجموعة ب عاد ثلاثة بعد خمسة أيام واثنان بعد سبعة أيام. لم يعد أحد من الباقين خلال الأسبوع الأول.",
    task: "اختاروا عدد أيام المتابعة لكل شخص بدءًا من اليوم التالي للحجز الأول وحتى نهاية اليوم الأخير. احسبوا المجموعة فقط بعد انتهاء مدة متابعتها كاملة. متى نعرف أن أحدًا لم يعد ومتى يكون الحكم مبكرًا؟",
    group: "المجموعة", groups: ["المجموعتان", "أ · البداية في اليوم 1", "ب · البداية في اليوم 5"],
    through: "الفحص في نهاية اليوم", window: "أيام المتابعة لكل شخص", waiting: "ما زالوا قيد المتابعة", count: "العائدون من بين من اكتملت متابعتهم", rate: "نسبة العودة", pending: "لا نتيجة بعد",
    reveal: "تحقّقوا من ثلاث حالات",
    steps: [
      "في نهاية اليوم 8 أكملت المجموعة أ وحدها سبعة أيام. عاد ستة من عشرة، أي 60%. نحسب أيضًا من عاد في اليوم الأخير.",
      "اختاروا المجموعة ب وحدها في اليوم 8. لا نتيجة بعد لمتابعة سبعة أيام. أمّا لمتابعة ثلاثة أيام فالنتيجة 0% لأن أحدًا لم يعد من اليوم 6 حتى نهاية اليوم 8.",
      "في نهاية اليوم 12 أكملت المجموعتان سبعة أيام. ستة وخمسة يساويان 11 من أصل 20، أي 55%. لو حسبنا العشرين جميعًا في اليوم 8 لانخفضت النسبة خطأً إلى 30%.",
    ],
    final: "حدّدوا معنى العودة قبل التجربة التالية. إذا حجز شخص واحد ثلاث مرات أخرى، فهل يعني ذلك أن ثلاثة أشخاص عادوا؟",
  },
  ru: {
    heading: "Сколько человек снова забронировали комнату для занятий?",
    intro: "В вымышленной библиотеке десять человек впервые забронировали комнату в день 1 и ещё десять в день 5. Возвращение отмечаем только по второй брони. Числа придуманы для упражнения.",
    log: "В группе А двое вернулись через день, двое через три дня, один через пять дней и один через семь дней. В группе Б трое вернулись через пять дней и двое через семь дней. Остальные за первую неделю не вернулись.",
    task: "Выберите срок наблюдения. Считайте со следующего дня после первой брони по последний день включительно. Учитывайте группу только после окончания всего срока. Когда можно сказать, что никто не вернулся, а когда судить ещё рано?",
    group: "Группа", groups: ["Обе группы", "А · Старт в день 1", "Б · Старт в день 5"],
    through: "День проверки к вечеру", window: "Дней наблюдения на человека", waiting: "Ещё под наблюдением", count: "Вернулись среди тех, за кем завершили наблюдение", rate: "Доля вернувшихся", pending: "Пока нет результата",
    reveal: "Проверьте три случая",
    steps: [
      "К концу дня 8 только за группой А наблюдали семь дней. Вернулись шесть из десяти, то есть 60%. Участника, который вернулся в последний день, тоже учитываем.",
      "Выберите только группу Б и день 8. Для семидневного срока результата ещё нет. Для трёхдневного срока результат равен 0%, ведь с дня 6 по день 8 никто не вернулся.",
      "К концу дня 12 у обеих групп прошло семь дней. Шесть плюс пять дают 11 из 20, то есть 55%. Если бы в день 8 учли всех двадцать, то ошибочно получили бы всего 30%.",
    ],
    final: "До нового эксперимента решите, что считать возвращением. Если один человек забронировал комнату ещё три раза, означает ли это, что вернулись трое?",
  },
};

const groups = [
  { start: 1, returns: [1, 1, 3, 3, 5, 7] },
  { start: 5, returns: [5, 5, 5, 7, 7] },
];

export function BookingLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [group, setGroup] = useState(0);
  const [day, setDay] = useState(8);
  const [days, setDays] = useState(7);
  const selected = groups.filter((_, index) => group === 0 || group === index + 1);
  const complete = selected.filter(g => g.start + days <= day);
  const total = complete.length * 10;
  const returned = complete.reduce((sum, g) => sum + g.returns.filter(n => n <= days).length, 0);
  return <section id="booking-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.log}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      <label>{t.group}
        <select id={id+"-group"} disabled={!ready} value={group} onChange={e => setGroup(Number(e.target.value))}>
          {t.groups.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
      </label>
      <label>{t.through}
        <select id={id+"-day"} disabled={!ready} value={day} onChange={e => setDay(Number(e.target.value))}>
          {[5,8,10,12].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.window}
        <select id={id+"-days"} disabled={!ready} value={days} onChange={e => setDays(Number(e.target.value))}>
          {[3,5,7].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
    </div>
    <output htmlFor={id+"-group "+id+"-day "+id+"-days"} aria-live="polite" aria-atomic="true">
      <span>{t.waiting}<bdi>{selected.length * 10 - total}</bdi></span>
      <span>{t.count}<bdi dir={total ? "ltr" : "auto"}>{total ? returned+" / "+total : t.pending}</bdi></span>
      <span>{t.rate}<bdi dir={total ? "ltr" : "auto"}>{total ? (100 * returned / total)+"%" : t.pending}</bdi></span>
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{t.final}</p>
    </details>
  </section>;
}
