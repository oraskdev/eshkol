"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./CountingReaders.module.css";

const labels = {
  he: {
    task: "נניח שכל השישה ענו עכשיו. כמה מהם צריכים לתמוך כדי לשבור את השוויון? נסו לשנות את המספר.",
    field: "תומכים מבין ששת המשיבים הנוספים", yes: "בעד", no: "נגד",
    tie: "תיקו. שמונה הם בדיוק מחצית מהקבוצה.", majority: "יש רוב לסיור. יותר ממחצית הקבוצה בעד.",
  },
  en: {
    task: "Suppose all six now reply. How many must vote yes to break the tie? Change the number to test your prediction.",
    field: "Yes votes among the six new replies", yes: "For", no: "Against",
    tie: "A tie. Eight is exactly half the group.", majority: "The trip has a majority. More than half the group voted yes.",
  },
  ar: {
    task: "لنفترض أن الستة أجابوا الآن. كم صوتًا مؤيدًا نحتاج لكسر التعادل؟ غيّر العدد لاختبار توقّعك.",
    field: "عدد المؤيدين بين المجيبين الستة الجدد", yes: "مع", no: "ضد",
    tie: "تعادل. ثمانية أفراد هم نصف المجموعة بالضبط.", majority: "الأغلبية تؤيد الرحلة. صوّت أكثر من نصف المجموعة لصالحها.",
  },
  ru: {
    task: "Допустим, все шестеро ответили. Сколько из них должны проголосовать за поход, чтобы сторонников похода стало больше, чем противников? Измените число и проверьте свой ответ.",
    field: "Сколько из шести новых голосов отдано за поход", yes: "За", no: "Против",
    tie: "Поровну. Восемь человек — ровно половина группы.", majority: "Большинство за поход. Его поддержало больше половины группы.",
  },
};

export function VoteLab({ locale }: { locale: Locale }) {
  const id = useId();
  // Keep the server-rendered tally and selector in sync until events are handled.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [extra, setExtra] = useState(0);
  const t = labels[locale];
  const yes = 8 + extra;
  const no = 2 + (6 - extra);
  return <div className={styles.vote}>
    <p>{t.task}</p>
    <label htmlFor={id}>{t.field}</label>
    <select id={id} disabled={!ready} value={extra} onChange={event => setExtra(Number(event.target.value))}>
      {[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
    </select>
    <div aria-hidden="true" className={styles.ballots}>
      {Array.from({ length: 16 }, (_, i) => <span key={i} data-against={i >= yes || undefined}>{i < yes ? "+" : "−"}</span>)}
    </div>
    <output htmlFor={id} aria-live="polite" aria-atomic="true">
      {t.yes} <bdi dir="ltr">8 + {extra} = {yes}</bdi>
      <br />{t.no} <bdi dir="ltr">2 + {6 - extra} = {no}</bdi>
      <strong>{yes > no ? t.majority : t.tie}</strong>
    </output>
  </div>;
}
