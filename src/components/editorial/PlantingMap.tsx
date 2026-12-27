"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";
import map from "./PlantingMap.module.css";

const labels = {
  he: {
    title: "מקרא מפה · כמה עצים כבר בחצר?",
    intro: "זו חצר דמיונית. במפה שבעה סימנים. לפני שמסמנים משהו, ספרו כמה עצים כבר ניטעו. מה יקרה אם ייטעו עצים רק במקומות א ו־ג?",
    tree: "עץ קיים", site: "מקום מוצע", names: ["א", "ב", "ג"],
    choose: "סמנו רק מקומות שבהם בוצעה שתילה. בטלו סימון כדי לנסות תכנית אחרת.",
    planted: "ניטע עץ במקום", total: "עצים בחצר כעת", left: "מקומות שעדיין מוצעים",
    reveal: "איך בודקים את התחזית?",
    why: "בהתחלה יש ארבעה עיגולים ושלושה משולשים. שתילה במקומות א ו־ג מחליפה שני משולשים בעיגולים. כעת יש שישה עצים ומקום מוצע אחד. מספר הסימנים נשאר שבעה, כי כל מקום נספר פעם אחת.",
  },
  en: {
    title: "Map key · How many trees are in the yard?",
    intro: "This imaginary schoolyard has seven map symbols. Before ticking any boxes, count the trees already there. What would change if trees were planted only at A and C?",
    tree: "Existing tree", site: "Proposed site", names: ["A", "B", "C"],
    choose: "Tick only the sites where planting is complete. Untick a site to try another plan.",
    planted: "Tree planted at", total: "Trees in the yard now", left: "Sites still proposed",
    reveal: "How can you check your prediction?",
    why: "Start with four circles and three triangles. Planting at A and C replaces two triangles with circles. That gives six trees and one proposed site. There are still seven symbols because each place counts once.",
  },
  ar: {
    title: "مفتاح الخريطة · كم شجرة في الساحة؟",
    intro: "في خريطة ساحة المدرسة الخيالية سبعة رموز. قبل تحديد أيّ مربّع، عدّ الأشجار الموجودة. ماذا يتغيّر إذا زرعنا شجرتين في الموقعين أ وج فقط؟",
    tree: "شجرة موجودة", site: "موقع مقترح", names: ["أ", "ب", "ج"],
    choose: "حدّد فقط المواقع التي تمت فيها الزراعة. ألغِ التحديد لتجربة خطة أخرى.",
    planted: "زُرعت شجرة في الموقع", total: "عدد الأشجار الآن", left: "مواقع ما زالت مقترحة",
    reveal: "كيف نتحقّق من التوقّع؟",
    why: "نبدأ بأربع دوائر وثلاثة مثلثات. بعد الزراعة في الموقعين أ وج نضع دائرتين مكان مثلثين. لدينا الآن ستّ أشجار وموقع مقترح واحد. يظلّ عدد الرموز سبعة لأننا نحسب كل موقع مرة واحدة.",
  },
  ru: {
    title: "Условные знаки · Сколько деревьев во дворе?",
    intro: "На плане вымышленного школьного двора семь знаков. Прежде чем ставить галочки, посчитайте деревья, которые уже растут во дворе. Что изменится, если посадить деревья только в точках А и В?",
    tree: "Дерево", site: "Место для посадки", names: ["А", "Б", "В"],
    choose: "Отметьте только места, где уже посадили дерево. Снимите галочку, чтобы попробовать другой план.",
    planted: "Дерево посажено в точке", total: "Деревьев во дворе сейчас", left: "Мест в плане посадки",
    reveal: "Как проверить свой прогноз?",
    why: "Вначале на плане четыре круга и три треугольника. После посадки в точках А и В два треугольника заменяются кругами. Теперь во дворе шесть деревьев и одно место для посадки. Знаков по-прежнему семь, потому что каждое место учитывается один раз.",
  },
};

export function PlantingMap({ locale }: { locale: Locale }) {
  const t = labels[locale];
  const [ready, setReady] = useState(false);
  const [planted, setPlanted] = useState([false, false, false]);
  useEffect(() => setReady(true), []);
  const added = planted.filter(Boolean).length;
  return <section className={styles.lab} id="planting-map" aria-labelledby="planting-title">
    <h2 id="planting-title">{t.title}</h2>
    <p>{t.intro}</p>
    <div className={map.key}>
      <span><b aria-hidden="true">●</b> {t.tree}</span>
      <span><b aria-hidden="true">▲</b> {t.site}</span>
    </div>
    <ul className={map.yard} role="list">
      {[null, 0, null, 1, null, 2, null].map((site, i) => {
        const tree = site === null || planted[site];
        return <li key={i}>
          <b aria-hidden="true">{tree ? "●" : "▲"}</b>
          <span className={map.hidden}>{tree ? t.tree : t.site} </span>
          {site !== null && t.names[site]}
        </li>;
      })}
    </ul>
    <fieldset disabled={!ready} className={map.sites}>
      <legend>{t.choose}</legend>
      {t.names.map((name, i) => <label key={name}>
        <input type="checkbox" checked={planted[i]} onChange={() =>
          setPlanted(old => old.map((value, j) => i === j ? !value : value))} />
        <span>{t.planted} {name}</span>
      </label>)}
    </fieldset>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.total}<bdi>{4 + added}</bdi></span>
      <span>{t.left}<bdi>{3 - added}</bdi></span>
    </output>
    <details><summary>{t.reveal}</summary><p>{t.why}</p></details>
  </section>;
}
