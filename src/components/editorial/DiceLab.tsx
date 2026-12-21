"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./DiceLab.module.css";

const labels = {
  he: {
    heading: "מה הסיכוי להגיע לסיום בהטלה אחת?",
    intro: "נמציא שני כללי סיום לאותו לוח. זו דוגמה לכיתה בלבד. אי אפשר להסיק ממנה כיצד שיחקו בעת העתיקה.",
    setup: "מטילים שתי קוביות הוגנות ובלתי תלויות, אדומה וכחולה. השורות מייצגות את הקובייה האדומה והעמודות את הכחולה. כל אחד מ־36 הזוגות סביר באותה מידה.",
    distance: "צעדים עד הסיום", exact: "צריך להגיע בדיוק", minimum: "מותר גם לעבור את הסיום",
    caption: "סכום הקוביות בכל זוג. כוכב מסמן הגעה מדויקת וסימן פלוס מסמן מעבר לסיום.",
    challenge: "לפני שמשנים את המרחק, שערו מה יקרה אם יישארו שמונה צעדים במקום שבעה. האם הסיכוי יקטן באותה מידה בשני הכללים?",
    reveal: "בדקו את ההשערה",
    seven: "לסכום שבע יש שישה זוגות, מאחת ושש ועד שש ואחת. אם מותר לעבור את הסיום מוסיפים עוד 15 זוגות שסכומם גדול משבע.",
    eight: "לסכום שמונה נשארים חמישה זוגות. בכלל המדויק מאבדים אפשרות אחת. בכלל שמתיר לעבור מאבדים את כל ששת הזוגות שסכומם שבע. לכן השינוי בכללים משפיע על גודל ההפרש.",
  },
  en: {
    heading: "What are the chances of finishing in one roll?",
    intro: "Try two invented rules for the same board. These classroom rules tell us nothing about how people played in antiquity.",
    setup: "Roll two fair, independent dice. Rows show the red die and columns show the blue die. Each of the 36 ordered pairs is equally likely.",
    distance: "Spaces to the finish", exact: "Land exactly on the finish", minimum: "Reach or pass the finish",
    caption: "Each cell shows the sum. A star marks an exact finish and a plus sign marks a roll past it.",
    challenge: "Before changing the distance, predict what happens when you need eight spaces instead of seven. Will both chances fall by the same amount?",
    reveal: "Check your prediction",
    seven: "Six pairs make seven, from one and six to six and one. If passing the finish counts, add the 15 pairs that total more than seven.",
    eight: "Five pairs make eight. The exact rule loses one winning outcome. The other rule loses all six pairs that make seven. The size of the drop depends on the rule.",
  },
  ar: {
    heading: "ما احتمال الوصول إلى النهاية برمية واحدة؟",
    intro: "لنجرّب قاعدتين من ابتكارنا على اللوحة نفسها. هذا مثال تعليمي ولا نستنتج منه كيف لعب الناس في العصور القديمة.",
    setup: "نرمي حجرَي نرد عادلين ومستقلين. تمثّل الصفوف الحجر الأحمر والأعمدة الحجر الأزرق. لكل زوج من الأزواج المرتبة الستة والثلاثين الاحتمال نفسه.",
    distance: "عدد الخانات المتبقية", exact: "الوصول إلى النهاية بالضبط", minimum: "الوصول إلى النهاية أو تجاوزها",
    caption: "في كل خانة مجموع العددين. تشير النجمة إلى الوصول بالضبط وتشير علامة الجمع إلى تجاوز النهاية.",
    challenge: "قبل تغيير المسافة، توقّعوا ما يحدث إذا بقيت ثماني خانات بدلًا من سبع. هل ينخفض الاحتمال بالمقدار نفسه في الحالتين؟",
    reveal: "تحقّقوا من توقّعكم",
    seven: "هناك ستة أزواج مجموعها سبعة، من واحد وستة إلى ستة وواحد. إذا سُمح بتجاوز النهاية نضيف 15 زوجًا مجموع كل منها أكبر من سبعة.",
    eight: "هناك خمسة أزواج مجموعها ثمانية. نفقد نتيجة رابحة واحدة عند اشتراط الوصول بالضبط. وعند السماح بالتجاوز نفقد الأزواج الستة التي مجموعها سبعة. لذا يختلف مقدار الانخفاض باختلاف القاعدة.",
  },
  ru: {
    heading: "Какова вероятность финишировать за один бросок?",
    intro: "Придумаем два правила для одной доски. Этот учебный пример не говорит о том, как играли в древности.",
    setup: "У каждого из двух кубиков все грани равновероятны, а результаты бросков независимы. Строки показывают результат красного кубика, столбцы — синего. Все 36 упорядоченных пар равновероятны.",
    distance: "Сколько клеток до финиша", exact: "Попасть точно на финиш", minimum: "Дойти до финиша или пройти дальше",
    caption: "В клетках указана сумма. Звёздочка означает точное попадание, плюс — выход за финиш.",
    challenge: "Прежде чем менять расстояние, предположите, что будет, если до финиша восемь клеток вместо семи. Одинаково ли уменьшатся обе вероятности?",
    reveal: "Проверить предположение",
    seven: "Семь можно получить шестью способами, от единицы и шестёрки до шестёрки и единицы. Если разрешено пройти дальше, добавим ещё 15 пар с суммой больше семи.",
    eight: "Сумму восемь дают пять пар. При точном попадании мы теряем один выигрышный исход. По второму правилу исчезают сразу шесть пар с суммой семь. От правила зависит, насколько уменьшится вероятность.",
  },
};

const faces = [1, 2, 3, 4, 5, 6];
const sums = faces.map(red => faces.map(blue => red + blue));

export function DiceLab({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  const [distance, setDistance] = useState(7);
  useEffect(() => setReady(true), []);
  const exact = sums.flat().filter(sum => sum === distance).length;
  const minimum = sums.flat().filter(sum => sum >= distance).length;
  return <section className={styles.lab} id="dice-lab" tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.setup}</p>
    <p>{t.challenge}</p>
    <label>{t.distance}
      <select id={id+"-distance"} disabled={!ready} value={distance} onChange={e => setDistance(Number(e.target.value))}>
        {Array.from({length:11}, (_, i) => <option key={i} value={i+2}>{i+2}</option>)}
      </select>
    </label>
    <output htmlFor={id+"-distance"} aria-live="polite" aria-atomic="true">
      <span>{t.exact} <bdi dir="ltr">{exact}/36</bdi></span>
      <span>{t.minimum} <bdi dir="ltr">{minimum}/36</bdi></span>
    </output>
    <table className={styles.outcomes}>
      <caption>{t.caption}</caption>
      <thead><tr><td aria-hidden="true">+</td>{faces.map(n => <th scope="col" key={n}>{n}</th>)}</tr></thead>
      <tbody>{sums.map((row,i) => <tr key={i}>
        <th scope="row">{faces[i]}</th>
        {row.map((sum,j) => <td key={j} dir="ltr" data-result={sum===distance ? "hit" : sum>distance ? "past" : undefined}>
          {sum}{sum === distance ? "★" : sum > distance ? "+" : ""}
        </td>)}
      </tr>)}</tbody>
    </table>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.seven}</p>
      <bdi dir="ltr">6/36 → (6 + 15)/36 = 21/36</bdi>
      <p>{t.eight}</p>
      <bdi dir="ltr">6/36 − 5/36 = 1/36</bdi><br/>
      <bdi dir="ltr">21/36 − 15/36 = 6/36</bdi>
    </details>
  </section>;
}
