"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { bridgeRouteTitle } from "@/lib/editorial/news-activities";
import styles from "./ClassroomLab.module.css";

const copy = {
  he: {
    intro: "במפה הדמיונית ארבע עמודות משמאל לימין, A עד D, וארבע שורות מלמעלה למטה. הנהר עובר בין B ל־C. מתחילים בנקודה A2 ויוצאים לספרייה בצד ימין. כל קטע בין שתי נקודות סמוכות הוא רחוב אחד. אפשר לחצות את הנהר רק בגשר העליון בשורה 1 או בתחתון בשורה 4. אין קיצורי דרך באלכסון.",
    target: "מיקום הספרייה", closure: "איזה גשר סגור?", none: "שניהם פתוחים",
    top: "הגשר העליון", bottom: "הגשר התחתון", closed: "סגור", equal: "שני המסלולים שווים",
    shortest: "הדרך הקצרה בקטעי רחוב", extra: "תוספת לעומת שני גשרים פתוחים",
    hint: "נסו להזיז את הספרייה שורה אחת למעלה. איזה גשר כדאי לבחור עכשיו?",
    question: "כשהספרייה בנקודה D3, האם סגירת הגשר העליון מאריכה את הדרך?",
    answer: "לא. בשני המסלולים עוברים 3 קטעים לרוחב ועוד 3 לאורך. כל מסלול דורש 6 קטעים. מהמפה אפשר להסיק מה המרחק, אבל בלי נתוני מהירות אי אפשר לדעת כמה זמן תימשך הנסיעה.",
    reset: "חזרה למפה הראשונה",
  },
  en: {
    intro: "This fictional map has columns A to D from left to right and rows 1 to 4 from top to bottom. The river runs between B and C. Start at A2 and head to the library on the right. Each line between adjacent dots is one block. Cross the river only by the upper bridge on row 1 or the lower bridge on row 4. No diagonal shortcuts.",
    target: "Library location", closure: "Which bridge is closed?", none: "Both open",
    top: "Upper bridge", bottom: "Lower bridge", closed: "Closed", equal: "Both routes tie",
    shortest: "Shortest route in blocks", extra: "Extra blocks compared with both open",
    hint: "Move the library up one row. Which bridge would you choose now?",
    question: "With the library at D3, does closing the upper bridge add distance?",
    answer: "No. Both routes take 3 horizontal and 3 vertical blocks, for a total of 6. The map tells us the distance. We need speed information to work out travel time.",
    reset: "Restore the first map",
  },
  ar: {
    intro: "تضم الخريطة الخيالية أعمدة من A إلى D من اليسار إلى اليمين وصفوفًا من 1 إلى 4 من الأعلى إلى الأسفل. يمر النهر بين B وC. ابدأ من A2 واتجه إلى المكتبة على اليمين. كل خط بين نقطتين متجاورتين يمثل مقطع شارع واحدًا. يمكنك عبور النهر فقط من الجسر العلوي في الصف 1 أو السفلي في الصف 4. لا تتحرك قطريًا.",
    target: "موقع المكتبة", closure: "أي جسر مغلق؟", none: "كلاهما مفتوح",
    top: "الجسر العلوي", bottom: "الجسر السفلي", closed: "مغلق", equal: "المساران متساويان",
    shortest: "عدد المقاطع في أقصر مسار", extra: "المقاطع الإضافية مقارنة بفتح الجسرين",
    hint: "انقل المكتبة صفًا واحدًا إلى الأعلى. أي جسر تختار الآن؟",
    question: "عندما تكون المكتبة عند D3، هل يزيد إغلاق الجسر العلوي طول الطريق؟",
    answer: "لا. في كل مسار نقطع 3 مقاطع أفقيًا و3 رأسيًا، أي 6 مقاطع في المجموع. نعرف المسافة من الخريطة، لكننا نحتاج إلى معلومات عن السرعة لحساب زمن الرحلة.",
    reset: "العودة إلى الخريطة الأولى",
  },
  ru: {
    intro: "На вымышленной карте столбцы от A до D идут слева направо, ряды от 1 до 4 сверху вниз. Между B и C течёт река. Пройдите от A2 до библиотеки справа. Отрезок между соседними точками равен одному кварталу. Перейти реку можно только по верхнему мосту в ряду 1 или по нижнему в ряду 4. По диагонали ходить нельзя.",
    target: "Где библиотека?", closure: "Какой мост закрыт?", none: "Оба открыты",
    top: "Верхний мост", bottom: "Нижний мост", closed: "Закрыт", equal: "Длины маршрутов равны",
    shortest: "Кратчайший путь в кварталах", extra: "Лишние кварталы по сравнению с двумя открытыми мостами",
    hint: "Переместите библиотеку на один ряд вверх. Какой мост вы теперь выберете?",
    question: "Если библиотека в D3, удлинится ли путь при закрытии верхнего моста?",
    answer: "Нет. Оба маршрута проходят 3 квартала по горизонтали и 3 по вертикали, всего 6. По карте можно определить расстояние. Чтобы рассчитать время в пути, нужно знать скорость.",
    reset: "Вернуть исходную карту",
  },
};

const rows = [1, 2, 3, 4];
export function bridgeDistances(destination: number, closed: number) {
  // Every crossing requires three horizontal steps, plus travel to and from the bridge row.
  const via = (row: number) => 3 + Math.abs(2 - row) + Math.abs(destination - row);
  const top = via(1), bottom = via(4);
  const shortest = closed === 1 ? bottom : closed === 4 ? top : Math.min(top, bottom);
  return { top, bottom, shortest, extra: shortest - Math.min(top, bottom) };
}

export function BridgeRoute({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [destination, setDestination] = useState(3);
  const [closed, setClosed] = useState(0);
  const r = bridgeDistances(destination, closed);
  const upper = closed !== 1 && r.top === r.shortest;
  const lower = closed !== 4 && r.bottom === r.shortest;
  const y = (row: number) => 39 + 41 * (row - 1);
  return <section id="bridge-route" className={styles.lab} aria-labelledby="bridge-heading" tabIndex={-1}>
    <h2 id="bridge-heading">{bridgeRouteTitle[locale]}</h2>
    <p>{t.intro}</p>
    <div className={styles.days}>
      <label>{t.target}
        <select dir="ltr" value={destination} onChange={e => setDestination(Number(e.target.value))}>
          {rows.map(row => <option key={row} value={row}>D{row}</option>)}
        </select>
      </label>
      <label>{t.closure}
        <select value={closed} onChange={e => setClosed(Number(e.target.value))}>
          <option value={0}>{t.none}</option><option value={1}>{t.top}</option><option value={4}>{t.bottom}</option>
        </select>
      </label>
    </div>
    <svg viewBox="0 0 300 187" className={styles.map} aria-hidden="true" direction="ltr">
      <rect x="136" y="23" width="28" height="155" rx="8" fill="#b4def6"/>
      <g fill="#173554" textAnchor="middle" fontWeight="700" fontSize="15">
        {["A","B","C","D"].map((letter, i) => <g key={letter}>
          <text x={51 + i * 66} y="18">{letter}</text>
          <path d={`M${51 + i * 66} 39v123`} stroke="#657a8d" strokeWidth="2"/>
        </g>)}
        {rows.map(row => <g key={row}>
          <text x="20" y={y(row) + 5}>{row}</text>
          <path d={`M51 ${y(row)}h66m66 0h66`} stroke="#657a8d" strokeWidth="2"/>
        </g>)}
      </g>
      {[1,4].map(row => <g key={row}>
        {closed === row
          ? <path d={`M143 ${y(row)-7}l14 14m0 -14l-14 14`} stroke="#9c251f" strokeWidth="4"/>
          : <path d={`M117 ${y(row)}h66`} stroke="#55677c" strokeWidth="4"/>}
        {(row === 1 ? upper : lower) && <path d={`M51 80H117V${y(row)}H183V${y(destination)}H249`}
          fill="none" stroke="#005c4d" strokeWidth="7" strokeLinejoin="round"/>}
      </g>)}
      <g fill="#173554" stroke="white" strokeWidth="2">
        {rows.map(row => [51,117,183,249].map(x =>
          <circle key={row + "-" + x} cx={x} cy={y(row)} r="5.5"/>))}
      </g>
      <circle cx="51" cy="80" r="8" fill="white" stroke="#005c4d" strokeWidth="4"/>
      <rect x="241" y={y(destination)-8} width="16" height="16" rx="2" fill="#ffc553" stroke="#173554" strokeWidth="3"/>
    </svg>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.top} · <bdi>{closed === 1 ? t.closed : r.top}</bdi></span>
      <span>{t.bottom} · <bdi>{closed === 4 ? t.closed : r.bottom}</bdi></span>
      <strong>{t.shortest} · <bdi>{r.shortest}</bdi></strong>
      <span>{upper && lower ? t.equal : upper ? t.top : t.bottom}</span>
      <span>{t.extra} · <bdi>{r.extra}</bdi></span>
    </output>
    <p>{t.hint}</p>
    <details><summary>{t.question}</summary><p>{t.answer}</p></details>
    <button type="button" onClick={() => { setDestination(3); setClosed(0); }}>{t.reset}</button>
  </section>;
}
