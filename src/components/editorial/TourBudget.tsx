"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    title: "נקודת איזון · כמה כרטיסים צריך למכור להופעה?",
    intro: "תרגיל לכיתות ז׳–ט׳. דמיינו אולם עם 60 מקומות. כל הסכומים בדולרים והומצאו לתרגול. ההוצאות האמיתיות של הלהקה אינן ידועות לנו. משלמים על האולם גם אם איש לא מגיע, ועל כל כרטיס שנמכר משלמים עמלה.",
    fields: ["שכירת האולם", "מחיר כרטיס", "עמלה לכרטיס", "כרטיסים שנמכרו"],
    net: "מכל כרטיס נשארים", income: "הכנסות ממכירת כרטיסים", cost: "שכירות ועמלות", min: "מינימום כרטיסים לכיסוי העלויות",
    loss: "חסר לכיסוי ההוצאות", gain: "עודף אחרי הוצאות", even: "ההכנסות מכסות בדיוק את ההוצאות.",
    impossible: "כל מחיר הכרטיס עובר לעמלה. לא נשאר כסף לשכירות גם באולם מלא.",
    capacity: "אין מספיק מקומות באולם. נסו להוזיל את השכירות או לשנות את מחיר הכרטיס.",
    round: "מחלקים את השכירות בסכום שנשאר מכל כרטיס ומעגלים כלפי מעלה לכרטיס שלם.",
    task: "אתגר · האם 54 כרטיסים יספיקו כשהשכירות היא 600, המחיר 15 והעמלה 4?",
    solution: "מכל כרטיס נשארים 11 דולר. מכירת 54 כרטיסים משאירה 594 דולר וחסרים 6. מכירת 55 משאירה 605 דולר, כלומר עודף של 5. נסו להעלות רק את העמלה ל־10. הפעם גם אולם מלא לא יספיק.",
  },
  en: {
    title: "Break-even point · How many concert tickets must we sell?",
    intro: "Grades 7–9. Imagine a venue with 60 seats. All amounts are in US dollars and invented for this exercise. We don’t know the band’s actual costs. Rent is due even if nobody comes. Each ticket sold incurs a fee.",
    fields: ["Venue rent", "Ticket price", "Fee per ticket", "Tickets sold"],
    net: "Kept per ticket", income: "Ticket revenue", cost: "Rent and fees", min: "Minimum tickets to cover costs",
    loss: "Shortfall", gain: "Surplus after costs", even: "Revenue exactly covers costs.",
    impossible: "The fee takes the entire ticket price. Even a full house leaves nothing for rent.",
    capacity: "The venue has too few seats. Try lower rent or a different ticket price.",
    round: "Divide rent by the amount kept per ticket and round up to the next whole ticket if needed.",
    task: "Challenge · Will 54 tickets cover rent of 600 at a price of 15 and a fee of 4?",
    solution: "Each ticket contributes 11 dollars. Selling 54 leaves 594, a shortfall of 6. Selling 55 leaves 605, a surplus of 5. Now change only the fee to 10. Even selling all 60 seats will fall short.",
  },
  ar: {
    title: "نقطة التعادل · كم تذكرة علينا أن نبيع للحفل؟",
    intro: "تمرين للصفوف من السابع إلى التاسع. تخيلوا قاعة فيها 60 مقعدًا. جميع المبالغ بالدولار الأمريكي وافترضناها للتمرين. لا نعرف النفقات الفعلية للفرقة. ندفع إيجار القاعة حتى لو لم يحضر أحد، وندفع عمولة عن كل تذكرة نبيعها.",
    fields: ["إيجار القاعة", "سعر التذكرة", "العمولة لكل تذكرة", "عدد التذاكر المبيعة"],
    net: "المتبقي من كل تذكرة", income: "إيرادات بيع التذاكر", cost: "الإيجار والعمولات", min: "أقل عدد من التذاكر لتغطية النفقات",
    loss: "العجز", gain: "الفائض بعد النفقات", even: "الإيرادات تساوي النفقات تمامًا.",
    impossible: "تستهلك العمولة سعر التذكرة كله. حتى لو امتلأت القاعة فلن يتبقى شيء للإيجار.",
    capacity: "عدد المقاعد غير كافٍ. جرّبوا خفض الإيجار أو تغيير سعر التذكرة.",
    round: "نقسم الإيجار على المبلغ المتبقي من كل تذكرة. إذا كان الناتج كسريًا نقرّبه إلى العدد الصحيح الأكبر.",
    task: "تحدٍّ · هل تكفي 54 تذكرة إذا كان الإيجار 600 وسعر التذكرة 15 والعمولة 4؟",
    solution: "يتبقى 11 دولارًا من كل تذكرة. بيع 54 تذكرة يترك 594 دولارًا، أي ينقصنا 6 دولارات. بيع 55 يترك 605 دولارات، أي فائضًا قدره 5 دولارات. ارفعوا العمولة وحدها إلى 10. لن يكفي حتى بيع كل التذاكر.",
  },
  ru: {
    title: "Точка безубыточности · Сколько билетов нужно продать на концерт?",
    intro: "Задание для 7–9-х классов. Представьте зал на 60 мест. Все суммы в долларах США придуманы для упражнения. Реальные расходы группы нам неизвестны. Аренду нужно оплатить, даже если никто не придёт. За каждый проданный билет взимается комиссия.",
    fields: ["Аренда зала", "Цена билета", "Комиссия за билет", "Продано билетов"],
    net: "Остаётся с билета", income: "Выручка от продажи билетов", cost: "Аренда и комиссии", min: "Минимум билетов для покрытия расходов",
    loss: "Не хватает", gain: "Остаток после оплаты расходов", even: "Выручка в точности покрывает расходы.",
    impossible: "Вся цена билета уходит на комиссию. Даже при полном зале на аренду ничего не останется.",
    capacity: "В зале не хватит мест. Попробуйте уменьшить аренду или изменить цену билета.",
    round: "Разделите аренду на сумму, которая остаётся с билета. Дробный результат округлите вверх до целого билета.",
    task: "Задача · Хватит ли 54 билетов, если аренда стоит 600, билет стоит 15, а комиссия равна 4?",
    solution: "С каждого билета остаётся 11 долларов. Продажа 54 билетов даст 594 доллара, не хватает 6. При продаже 55 билетов останется 605 долларов, на 5 больше расходов. Теперь увеличьте только комиссию до 10. Даже при полном зале денег не хватит.",
  },
};

const seats = 60;
const choices = [[360, 600, 900], [10, 15, 20], [2, 4, 10], [0, 20, 40, 50, 54, 55, seats]];

export function TourBudget({locale}: {locale: Locale}) {
  const t = copy[locale];
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [values, setValues] = useState([600, 15, 4, 54]);
  const [rent, price, fee, sold] = values;
  const net = price - fee;
  const revenue = sold * price;
  const costs = rent + fee * sold;
  const balance = revenue - costs;
  const minimum = net > 0 ? Math.ceil(rent / net) : null;

  return <section id="tour-budget" className={styles.lab} aria-labelledby="tour-budget-title">
    <h2 id="tour-budget-title">{t.title}</h2>
    <p>{t.intro}</p>
    <div className={styles.controls}>
      {choices.map((options, i) => <label key={i}>
        {t.fields[i]}
        <select disabled={!ready} value={values[i]} onChange={event => {
          const next = Number(event.target.value);
          setValues(previous => previous.map((value, j) => i === j ? next : value));
        }}>
          {options.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>)}
    </div>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.net}<bdi dir="ltr">{price} − {fee} = {net}</bdi></span>
      <span>{t.income}<bdi dir="ltr">{sold} × {price} = {revenue}</bdi></span>
      <span>{t.cost}<bdi dir="ltr">{rent} + {sold} × {fee} = {costs}</bdi></span>
      {minimum === null ? <span>{t.impossible}</span> : <>
        <span>{t.min}<bdi dir="ltr">⌈{rent} ÷ {net}⌉ = {minimum}</bdi></span>
        {minimum > seats && <span>{t.capacity}</span>}
      </>}
      <span>{balance === 0 ? t.even : balance > 0 ? t.gain : t.loss}
        <bdi dir="ltr">{Math.max(revenue,costs)} − {Math.min(revenue,costs)} = {Math.abs(balance)}</bdi>
      </span>
    </output>
    <p>{t.round}</p>
    <details><summary>{t.task}</summary><p>{t.solution}</p></details>
  </section>;
}
