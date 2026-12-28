"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";
import layout from "./CampusLab.module.css";

const copy = {
  he: {
    title: "סגירת קמפוסים · כמה מכללות נסגרו?",
    setup: "בתרגיל דמיוני זה לכל סטודנט קמפוס אחד בלבד. כל מכללה מפסיקה לפעול עם סגירת הקמפוס האחרון שלה. המספר ליד כל קמפוס מציין כמה סטודנטים למדו בו.",
    task: "סמנו קמפוסים שנסגרו. מצאו שתי דרכים לסגור שלושה קמפוסים כך שבכל פעם ייסגר מספר שונה של מכללות.",
    colleges: ["מכללת הנחל", "מכללת ההר"], site: "קמפוס", missing: "לא ידוע",
    sites: "קמפוסים שנסגרו", closed: "מכללות שנסגרו", students: "סטודנטים בקמפוסים שנסגרו",
    minimum: "לפחות", hint: "מספר הסטודנטים בקמפוס השלישי אינו ידוע. אפשר לסכום רק את הנתונים הידועים.",
    why: "איך אותה כמות מובילה לתוצאות שונות?",
    answer: "אם סוגרים את שלושת הקמפוסים של מכללת הנחל, מכללה אחת נסגרת. אם סוגרים שניים בנחל ואחד בהר, לכל מכללה נשאר קמפוס פתוח.",
  },
  en: {
    title: "Campus closures · How many colleges closed?",
    setup: "In this fictional example each student attends one campus. A college ceases operating when its last campus closes. The numbers show enrollment at each site.",
    task: "Check the campuses that closed. Find two ways to close three campuses with different numbers of college closures.",
    colleges: ["River College", "Hill College"], site: "Campus", missing: "unknown",
    sites: "Closed campuses", closed: "Closed colleges", students: "Students at closed campuses",
    minimum: "at least", hint: "Enrollment at campus 3 is unknown. Only the known numbers can be added.",
    why: "How can the same number give different results?",
    answer: "Closing all three River campuses closes one college. Close two at River and one at Hill instead and both colleges still have an open campus.",
  },
  ar: {
    title: "إغلاق الفروع الجامعية · كم كلية أُغلقت؟",
    setup: "في هذا المثال الخيالي يدرس كل طالب في فرع واحد فقط. تتوقف الكلية عن العمل عند إغلاق آخر فروعها. يبيّن الرقم بجانب كل فرع عدد طلابه.",
    task: "حدّد الفروع التي أُغلقت. جرّب طريقتين لإغلاق ثلاثة فروع بحيث يختلف عدد الكليات المغلقة في كل مرة.",
    colleges: ["كلية النهر", "كلية التل"], site: "الفرع", missing: "غير معروف",
    sites: "الفروع المغلقة", closed: "الكليات المغلقة", students: "عدد الطلاب في الفروع المغلقة",
    minimum: "على الأقل", hint: "عدد طلاب الفرع الثالث غير معروف. يمكن جمع الأعداد المعروفة فقط.",
    why: "كيف يختلف عدد الكليات رغم إغلاق العدد نفسه من الفروع؟",
    answer: "عند إغلاق فروع كلية النهر الثلاثة تُغلق كلية واحدة. أما إذا أغلقنا فرعين لكلية النهر وفرعًا لكلية التل فيبقى لكل كلية فرع مفتوح.",
  },
  ru: {
    title: "Закрытие кампусов · Сколько колледжей закрылось?",
    setup: "В этом вымышленном примере каждый студент учится в одном кампусе. Колледж прекращает работу, когда закрывается его последний кампус. Рядом с кампусом указано число студентов.",
    task: "Отметьте закрытые кампусы. Найдите два способа закрыть три кампуса так, чтобы число закрытых колледжей было разным.",
    colleges: ["Колледж «Река»", "Колледж «Холм»"], site: "Кампус", missing: "неизвестно",
    sites: "Закрыто кампусов", closed: "Закрыто колледжей", students: "Студентов в закрытых кампусах",
    minimum: "не менее", hint: "Число студентов в третьем кампусе неизвестно. Сложить можно только известные числа.",
    why: "Почему при одном числе кампусов результаты разные?",
    answer: "Если закрыть все три кампуса «Реки», закроется один колледж. Если закрыть два кампуса «Реки» и один кампус «Холма», у каждого колледжа останется открытый кампус.",
  },
};

const groups = [[0, 1, 2], [3, 4]];
const enrollment = [84, 36, null, 65, 48];

export function CampusLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [closed, setClosed] = useState([true, true, false, true, false]);
  const selected = enrollment.filter((_, i) => closed[i]);
  const known = selected.filter(n => n !== null);
  const incomplete = known.length !== selected.length;
  const sum = known.reduce((total, n) => total + n, 0);
  return <section id="campus-lab" className={styles.lab} aria-labelledby="campus-title">
    <h2 id="campus-title">{t.title}</h2>
    <p>{t.setup}</p>
    <p>{t.task}</p>
    <div className={layout.campuses}>
      {groups.map((sites, index) => <fieldset key={index} disabled={!ready}>
        <legend>{t.colleges[index]}</legend>
        {sites.map(i => <label key={i}>
          <input type="checkbox" checked={closed[i]}
            onChange={() => setClosed(prev => prev.map((value, j) => i === j ? !value : value))} />
          {t.site} {i + 1} · {enrollment[i] ?? t.missing}
        </label>)}
      </fieldset>)}
    </div>
    <output aria-live="polite" aria-atomic="true">
      <span>{t.sites}<bdi>{selected.length}</bdi></span>
      <span>{t.closed}<bdi>{groups.filter(sites => sites.every(i => closed[i])).length}</bdi></span>
      <span>{t.students}<bdi>{incomplete ? known.length ? t.minimum + " " + sum : t.missing : sum}</bdi></span>
      {incomplete && <span>{t.hint}</span>}
    </output>
    <details><summary>{t.why}</summary><p>{t.answer}</p></details>
  </section>;
}
