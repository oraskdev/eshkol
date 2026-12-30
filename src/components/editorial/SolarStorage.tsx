"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { solarStorageTitle } from "@/lib/editorial/news-activities";
import styles from "./ClassroomLab.module.css";

const copy = {
  he: {
    intro: "דגם דמיוני. כל הכמויות בקילוואט־שעה. ביום הראשון המכונית מייצרת 8 וצורכת 6. אפשר לשמור את העודף בלי הפסדים בסוללה ריקה. ביום השני צריך 7. משתמשים תחילה בייצור של אותו יום, אחר כך בסוללה ולבסוף ברשת.",
    capacity: "קיבולת הסוללה", sun: "ייצור ביום השני", stored: "נשמר ליום השני", lost: "עודף שלא נשמר", used: "נלקח מהסוללה", grid: "נדרש מהרשת ביום השני",
    hint: "נסו להגדיל את הקיבולת מ־2 ל־4. למה לא נחסכת עוד אנרגיה מהרשת?",
    question: "אם ביום השני מייצרים 6, מה הקיבולת הקטנה ביותר שתספיק בלי הרשת?",
    answer: "מספיקה קילוואט־שעה אחת. מתוך העודף של 2 שומרים 1. ביום השני מוסיפים אותה ל־6 ומגיעים ל־7. גם סוללה גדולה לא תוכל לשמור יותר מהעודף שנוצר.",
    reset: "חזרה לדוגמה שבכתבה",
  },
  en: {
    intro: "Fictional model. All amounts are in kilowatt-hours. On day one the car generates 8 and uses 6. An empty battery can store the surplus without losses. Day two needs 7. Use that day’s solar energy first, then the battery, then the grid.",
    capacity: "Battery capacity", sun: "Day two generation", stored: "Saved for day two", lost: "Surplus left unstored", used: "Drawn from battery", grid: "Needed from grid on day two",
    hint: "Raise capacity from 2 to 4. Why does grid use stay the same?",
    question: "If day two generates 6, what is the smallest capacity that avoids grid use?",
    answer: "One kilowatt-hour is enough. Save 1 of the 2 surplus units. Add it to 6 on day two to reach 7. Even a larger battery can only save as much surplus as the car generates.",
    reset: "Restore the story example",
  },
  ar: {
    intro: "نموذج افتراضي. كل الكميات بالكيلوواط ساعة. في اليوم الأول تولّد السيارة 8 وتستهلك 6. يمكن تخزين الفائض في بطارية فارغة من دون فقدان طاقة. نحتاج إلى 7 في اليوم الثاني. نستخدم طاقة الشمس لذلك اليوم أولًا ثم البطارية ثم الشبكة.",
    capacity: "سعة البطارية", sun: "إنتاج اليوم الثاني", stored: "المخزون لليوم الثاني", lost: "الفائض غير المخزّن", used: "المسحوب من البطارية", grid: "المطلوب من الشبكة في اليوم الثاني",
    hint: "ارفع السعة من 2 إلى 4. لماذا لا تتغير الكمية المسحوبة من الشبكة؟",
    question: "إذا بلغ إنتاج اليوم الثاني 6، فما أصغر سعة تكفي للاستغناء عن الشبكة؟",
    answer: "يكفي كيلوواط ساعة واحد. نخزّن 1 من فائض قدره 2، ونضيفه إلى 6 في اليوم الثاني لنصل إلى 7. حتى البطارية الكبيرة لا تستطيع تخزين أكثر من الفائض المتاح.",
    reset: "العودة إلى مثال الخبر",
  },
  ru: {
    intro: "Учебная модель. Все величины даны в киловатт-часах. В первый день машина вырабатывает 8 и расходует 6. Излишек можно сохранить в пустом аккумуляторе без потерь. Во второй день нужно 7. Сначала используем солнечную энергию этого дня, затем запас, затем энергию из сети.",
    capacity: "Ёмкость аккумулятора", sun: "Выработка во второй день", stored: "Запас на второй день", lost: "Излишек, который не удалось сохранить", used: "Взято из запаса", grid: "Нужно из сети во второй день",
    hint: "Увеличьте ёмкость с 2 до 4. Почему расход энергии из сети не меняется?",
    question: "Если во второй день выработка равна 6, какая минимальная ёмкость позволит обойтись без сети?",
    answer: "Достаточно одного киловатт-часа. Сохраним 1 из 2 лишних единиц. Во второй день прибавим его к 6 и получим 7. Даже большой аккумулятор не может запасти больше энергии, чем осталось в избытке.",
    reset: "Вернуть условия из статьи",
  },
};

export function solarBalance(capacity: number, generation: number) {
  const surplus = 8 - 6;
  const stored = Math.min(surplus, capacity);
  const shortfall = Math.max(0, 7 - generation);
  const used = Math.min(stored, shortfall);
  return { stored, lost: surplus - stored, used, grid: shortfall - used };
}

export function SolarStorage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [capacity, setCapacity] = useState(2);
  const [generation, setGeneration] = useState(4);
  const result = solarBalance(capacity, generation);
  return <section className={styles.lab} id="solar-storage" aria-labelledby="solar-storage-title" tabIndex={-1}>
    <h2 id="solar-storage-title">{solarStorageTitle[locale]}</h2>
    <p>{t.intro}</p>
    <div className={styles.days}>
      <label>{t.capacity}
        <select value={capacity} onChange={e => setCapacity(Number(e.target.value))}>
          {[0, 1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.sun}
        <select value={generation} onChange={e => setGeneration(Number(e.target.value))}>
          {Array.from({length: 11}, (_, n) => <option key={n}>{n}</option>)}
        </select>
      </label>
    </div>
    <output aria-live="polite" aria-atomic="true">
      {(["stored", "lost", "used"] as const).map(key =>
        <span key={key}>{t[key]} · <bdi>{result[key]}</bdi></span>)}
      <strong>{t.grid} · <bdi>{result.grid}</bdi></strong>
    </output>
    <p>{t.hint}</p>
    <details><summary>{t.question}</summary><p>{t.answer}</p></details>
    <button type="button" onClick={() => { setCapacity(2); setGeneration(4); }}>{t.reset}</button>
  </section>;
}
