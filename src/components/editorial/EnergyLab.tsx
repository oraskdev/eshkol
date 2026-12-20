"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./EnergyLab.module.css";

const copy = {
  he: {
    title: "כמה אנרגיה צריך המקרר בלילה?",
    lead: "בתרגיל דמיוני המקרר פועל בלי טעינה נוספת. ההספק הממוצע כולל את ההפסקות של המדחס. האנרגיה הזמינה כבר מביאה בחשבון הפסדים. הנתונים אינם מדידות מקולומביה.",
    rule: "כופלים הספק ממוצע בוואט בשעות הפעולה כדי לקבל ואט־שעה. אלף ואט־שעה הם קילוואט־שעה אחד.",
    power: "הספק ממוצע", hours: "שעות ללא טעינה", capacity: "אנרגיה זמינה למקרר",
    used: "צריכה", spare: "יישארו", short: "יחסרו", exact: "האנרגיה מספיקה בדיוק, בלי רזרבה.",
    task: "נסו תחילה על הנייר. המקרר צורך בממוצע 50 ואט במשך 12 שעות. לרשותו 600 ואט־שעה. מה יקרה אם הלילה יתארך בשעתיים? איזה הספק ממוצע יאפשר להשאיר 120 ואט־שעה בתום 12 שעות?",
    reveal: "בדיקת הפתרונות", first: "בלילה המקורי אין רזרבה. עוד שעתיים יוצרות חוסר של 100 ואט־שעה.",
    second: "כדי להשאיר רזרבה מפחיתים אותה מראש ומחלקים את היתרה במספר השעות. ההספק הממוצע המרבי הוא 40 ואט.",
    limit: "ביום שלם באותו ממוצע של 50 ואט נדרשים 1,200 ואט־שעה. כדי לבדוק אם הלוחות יטעינו את הסוללה מחדש צריך לדעת כמה אנרגיה יפיקו וכמה תיצרך ביום.",
    source: "יחידות הספק ואנרגיה · מינהל מידע האנרגיה של ארה״ב (באנגלית)",
  },
  en: {
    title: "How much energy does the fridge need overnight?",
    lead: "Imagine a fridge running without recharging. Average power includes time when the compressor is off. Available energy already accounts for losses. These are classroom examples, not measurements from Colombia.",
    rule: "Multiply average power in watts by hours to get watt-hours. One thousand watt-hours make one kilowatt-hour.",
    power: "Average power", hours: "Hours without charging", capacity: "Energy available to the fridge",
    used: "Energy used", spare: "Left over", short: "Short by", exact: "Exactly enough, with no reserve.",
    task: "Try this on paper first. A fridge averages 50 watts for 12 hours with 600 watt-hours available. What if the night lasts two hours longer? What average power would leave 120 watt-hours after 12 hours?",
    reveal: "Check both solutions", first: "The original night leaves no reserve. Two extra hours create a shortfall of 100 watt-hours.",
    second: "Set aside the reserve first. Divide the remaining energy by the hours to find the maximum average power of 40 watts.",
    limit: "At the same 50-watt average for a full day, the fridge uses 1,200 watt-hours. To tell if the panels can recharge the battery, we also need their energy output and daytime consumption.",
    source: "Measuring electricity · U.S. Energy Information Administration",
  },
  ar: {
    title: "كم تحتاج الثلاجة من الطاقة ليلاً؟",
    lead: "نفترض أن الثلاجة تعمل من دون إعادة شحن البطارية. يشمل متوسط القدرة فترات توقف الضاغط، والطاقة المتاحة محسوبة بعد خصم الفاقد. الأرقام أمثلة تعليمية وليست قياسات من كولومبيا.",
    rule: "نضرب متوسط القدرة بالواط في عدد الساعات فنحصل على الطاقة بالواط ساعة. كل ألف واط ساعة يساوي كيلوواط ساعة واحدًا.",
    power: "متوسط القدرة", hours: "عدد الساعات بلا شحن", capacity: "الطاقة المتاحة للثلاجة",
    used: "الطاقة المستهلكة", spare: "الفائض", short: "العجز", exact: "تكفي الطاقة بالضبط من دون احتياطي.",
    task: "جرّبوا الحل على الورق أولاً. تعمل الثلاجة بمتوسط قدرة 50 واط لمدة 12 ساعة، والمتاح 600 واط ساعة. ماذا لو طال الليل ساعتين؟ ما متوسط القدرة الذي يُبقي 120 واط ساعة بعد 12 ساعة؟",
    reveal: "تحقّقوا من الحلّين", first: "لا يبقى احتياطي في الليلة الأصلية. مع ساعتين إضافيتين ينقصنا 100 واط ساعة.",
    second: "نطرح الاحتياطي أولاً ثم نقسم الطاقة المتبقية على عدد الساعات. أقصى متوسط للقدرة هو 40 واط.",
    limit: "عند متوسط قدرة 50 واط ليوم كامل تستهلك الثلاجة 1200 واط ساعة. لمعرفة إن كانت الألواح ستعيد شحن البطارية نحتاج أيضًا إلى معرفة إنتاجها واستهلاك الطاقة نهارًا.",
    source: "قياس الكهرباء · إدارة معلومات الطاقة الأمريكية (بالإنجليزية)",
  },
  ru: {
    title: "Сколько энергии нужно холодильнику за ночь?",
    lead: "Представьте, что ночью аккумулятор не подзаряжается. Средняя мощность учитывает паузы в работе компрессора. Потери уже вычтены из доступной энергии. Числа придуманы для урока и не описывают установку в Колумбии.",
    rule: "Умножьте среднюю мощность в ваттах на время в часах. Получите энергию в ватт-часах. Тысяча ватт-часов равна одному киловатт-часу.",
    power: "Средняя мощность", hours: "Часы без подзарядки", capacity: "Доступная холодильнику энергия",
    used: "Расход энергии", spare: "Останется", short: "Не хватит", exact: "Энергии хватит ровно на это время, без запаса.",
    task: "Сначала решите на бумаге. Средняя мощность холодильника за 12 часов равна 50 Вт. Доступно 600 Вт·ч. Что изменится, если ночь продлится на два часа дольше? При какой средней мощности через 12 часов останется 120 Вт·ч?",
    reveal: "Проверить оба решения", first: "За обычную ночь запас исчерпан. Если добавить два часа, не хватит 100 Вт·ч.",
    second: "Сначала вычтем запас, затем разделим остаток энергии на число часов. Максимальная средняя мощность составит 40 Вт.",
    limit: "При той же средней мощности 50 Вт за сутки понадобится 1 200 Вт·ч. Чтобы узнать, успеют ли панели зарядить аккумулятор, нужны ещё данные о выработке и дневном расходе энергии.",
    source: "Измерение электроэнергии · Управление энергетической информации США (на английском)",
  },
};

export function EnergyLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [power, setPower] = useState(50);
  const [hours, setHours] = useState(12);
  const [available, setAvailable] = useState(600);
  const used = power * hours;
  const balance = available - used;
  const fields = [
    [t.power, power, setPower, [30, 40, 50, 60, 80], "W"],
    [t.hours, hours, setHours, [8, 10, 12, 14, 16, 24], "h"],
    [t.capacity, available, setAvailable, [480, 600, 720, 960, 1200], "Wh"],
  ] as const;
  return <section id="energy-lab" className={styles.lab} aria-labelledby={id} tabIndex={-1}>
    <h2 id={id}>{t.title}</h2>
    <p>{t.lead}</p>
    <p>{t.rule}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      {fields.map(([name, value, change, options, unit], n) =>
        <label key={unit}>{name}
          <select id={id+n} dir="ltr" disabled={!ready} value={value} onChange={e => change(Number(e.target.value))}>
            {options.map(x => <option key={x} value={x}>{x} {unit}</option>)}
          </select>
        </label>)}
    </div>
    <output htmlFor={fields.map((_, n) => id+n).join(" ")} aria-live="polite" aria-atomic="true">
      {t.used} <bdi dir="ltr">{power} W × {hours} h = {used} Wh</bdi>
      <span>{balance === 0 ? t.exact : balance > 0 ? t.spare : t.short}{" "}
        {!!balance && <bdi dir="ltr">{Math.abs(balance)} Wh</bdi>}
      </span>
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.first}</p>
      <bdi dir="ltr">50 × 12 = 600 Wh</bdi><br />
      <bdi dir="ltr">50 × 14 − 600 = 100 Wh</bdi>
      <p>{t.second}</p>
      <bdi dir="ltr">(600 − 120) ÷ 12 = 40 W</bdi>
      <p>{t.limit}</p>
    </details>
    <a href="https://www.eia.gov/energyexplained/electricity/measuring-electricity.php" hrefLang="en">{t.source}</a>
  </section>;
}
