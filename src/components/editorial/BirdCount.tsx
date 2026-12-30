"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { birdCountTitle } from "@/lib/editorial/news-activities";
import styles from "./BirdCount.module.css";

const text = {
  he: {
    intro: "תרגיל עם נתונים דמיוניים. בבריכה א׳ ראינו עשרה דרורים בעשר דקות. שנו את התצפית בבריכה ב׳. האם הבריכה שבה ראינו יותר ציפורים היא גם זו שבה ראינו יותר מינים?",
    names: ["דרורים", "אנפות", "שלדגים"], minutes: "דקות תצפית בבריכה ב׳",
    count: "מספר הציפורים בבריכה ב׳", species: "מספר המינים שנצפו בבריכה ב׳",
    birds: ["ראינו יותר ציפורים בבריכה א׳.", "ראינו אותו מספר ציפורים בשתי הבריכות.", "ראינו יותר ציפורים בבריכה ב׳."],
    richness: ["בבריכה א׳ ראינו יותר מינים.", "מספר המינים שנצפו שווה.", "בבריכה ב׳ ראינו יותר מינים."],
    unequal: "משך התצפיות שונה. השוו את הספירות אחרי עשר דקות בכל בריכה.",
    hint: "כל ציפור מוסיפה אחת לסכום. מין נספר פעם אחת אם ראינו לפחות ציפור אחת ממנו. אפס תצפיות אינו מוכיח שהמין נעדר.",
    task: "מצאו אותה כמות ציפורים ויותר מינים בבריכה ב׳. איך עושים זאת?",
    solution: "בעשר דקות ספרו שישה דרורים, שלוש אנפות ושלדג אחד. יחד עשר ציפורים משלושה מינים, לעומת עשר ממין אחד. כדאי לחזור על הספירה גם בשעה דומה ובאותו שטח.",
    reset: "חזרה לתצפית הראשונה",
  },
  en: {
    intro: "Use fictional counts. At pond A we saw ten sparrows in ten minutes. Change the observation at pond B. Does the pond with more birds also have more species in our count?",
    names: ["Sparrows", "Herons", "Kingfishers"], minutes: "Minutes at pond B",
    count: "Birds counted at pond B", species: "Species observed at pond B",
    birds: ["We saw more birds at A.", "We saw the same number of birds at both ponds.", "We saw more birds at B."],
    richness: ["We saw more species at A.", "The observed species counts are equal.", "We saw more species at B."],
    unequal: "Observation times differ. Compare counts after ten minutes at each pond.",
    hint: "Add every bird to the total. Count each species once if you saw at least one. Seeing none does not prove a species is absent.",
    task: "Can you match the bird total with more species at B? Show one way.",
    solution: "In ten minutes count six sparrows, three herons and one kingfisher. That makes ten birds of three species, compared with ten of one species. Repeat at similar times of day and cover equal areas.",
    reset: "Restore the first observation",
  },
  ar: {
    intro: "تدريب بأعداد افتراضية. عند البركة أ رأينا عشرة عصافير دورية في عشر دقائق. غيّر بيانات البركة ب. هل البركة التي رصدنا فيها طيورًا أكثر هي أيضًا التي رصدنا فيها أنواعًا أكثر؟",
    names: ["عصافير دورية", "طيور مالك الحزين", "طيور الرفراف"], minutes: "دقائق الرصد عند البركة ب",
    count: "عدد الطيور عند البركة ب", species: "عدد الأنواع المرصودة عند البركة ب",
    birds: ["رصدنا طيورًا أكثر عند أ.", "رصدنا العدد نفسه من الطيور عند البركتين.", "رصدنا طيورًا أكثر عند ب."],
    richness: ["رصدنا أنواعًا أكثر عند أ.", "تساوى عدد الأنواع المرصودة.", "رصدنا أنواعًا أكثر عند ب."],
    unequal: "تختلف مدة الرصد. قارن الأعداد بعد عشر دقائق عند كل بركة.",
    hint: "اجمع كل الطيور. احسب النوع مرة واحدة إذا رأيت طائرًا واحدًا منه على الأقل. عدم رؤية طائر من نوع معين لا يثبت غياب ذلك النوع.",
    task: "كيف يتساوى عدد الطيور ونرصد أنواعًا أكثر عند ب؟ اعرض مثالًا.",
    solution: "خلال عشر دقائق رصدنا ستة عصافير دورية وثلاثة طيور من مالك الحزين ورفرافًا واحدًا. المجموع عشرة طيور من ثلاثة أنواع مقابل عشرة من نوع واحد. نكرّر الرصد في وقت متقارب من اليوم وفي مساحتين متساويتين.",
    reset: "استعادة الرصد الأول",
  },
  ru: {
    intro: "Учебный пример с вымышленными данными. У пруда А за десять минут мы увидели десять воробьёв. Измените наблюдения у пруда Б. Всегда ли там, где мы заметили больше птиц, мы насчитали и больше видов?",
    names: ["Воробьи", "Цапли", "Зимородки"], minutes: "Минуты наблюдения у пруда Б",
    count: "Число птиц у пруда Б", species: "Число замеченных видов у пруда Б",
    birds: ["У пруда А увидели больше птиц.", "У обоих прудов увидели поровну птиц.", "У пруда Б увидели больше птиц."],
    richness: ["У пруда А заметили больше видов.", "Число замеченных видов одинаково.", "У пруда Б заметили больше видов."],
    unequal: "Время наблюдения разное. Сравните результаты за десять минут у каждого пруда.",
    hint: "Сложите всех птиц. Вид учитывайте один раз, если заметили хотя бы одну особь. Если вы не увидели птиц какого-то вида, это ещё не значит, что их там нет.",
    task: "Как получить столько же птиц, но больше видов у пруда Б? Показать пример.",
    solution: "За десять минут мы заметили шесть воробьёв, трёх цапель и одного зимородка. Итого десять птиц трёх видов против десяти птиц одного вида. Повторите подсчёт в сходное время суток на равных площадях.",
    reset: "Вернуть исходные данные",
  },
} satisfies Record<Locale, object>;

const initial = [3, 2, 1];
const options = Array.from({ length: 11 }, (_, i) => i);

export function BirdCount({ locale }: { locale: Locale }) {
  const t = text[locale];
  const [counts, setCounts] = useState(initial);
  const [minutes, setMinutes] = useState(10);
  const total = counts.reduce((a, b) => a + b, 0);
  const species = counts.filter(n => n > 0).length;
  return <section id="bird-count" aria-labelledby="bird-count-title" tabIndex={-1} className={styles.lab}>
    <h2 id="bird-count-title">{birdCountTitle[locale]}</h2>
    <p>{t.intro}</p>
    <div className={styles.controls}>
      {t.names.map((name, i) => <label key={name}>{name}
        <select value={counts[i]} onChange={e => {
          const value = Number(e.target.value);
          setCounts(previous => previous.map((n, j) => i === j ? value : n));
        }}>{options.map(n => <option key={n}>{n}</option>)}</select>
      </label>)}
      <label>{t.minutes}
        <select value={minutes} onChange={e => setMinutes(Number(e.target.value))}>
          {[5, 10, 20].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
    </div>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.count} · <bdi>{total}</bdi></span>
      <span>{t.species} · <bdi>{species}</bdi></span>
      {minutes === 10 ? <>{t.birds[1 + Math.sign(total - 10)]} {t.richness[1 + Math.sign(species - 1)]}</> : t.unequal}
    </output>
    <p>{t.hint}</p>
    <details><summary>{t.task}</summary><p>{t.solution}</p></details>
    <button type="button" onClick={() => { setCounts(initial); setMinutes(10); }}>{t.reset}</button>
  </section>;
}
