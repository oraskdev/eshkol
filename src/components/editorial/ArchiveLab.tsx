"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "אילו ערבים מופיעים בכל שלושת המסמכים?",
    intro: "תרגיל דמיוני לכיתות ו׳–ח׳. תושבים ביקשו לפתוח ספרייה בערב בשבוע מסוים. נשווה עצומה, החלטת מועצה ויומן פתיחה חתום מאותו שבוע.",
    task: "בחרו את הערבים המתועדים בכל מקור. תחילה נסו למצוא ערב שהתושבים ביקשו, המועצה אישרה והספרייה נפתחה בו. אם מקור חסר, אי אפשר להסיק שהספרייה הייתה סגורה.",
    sources: ["עצומה · ביקשו", "פרוטוקול · אישרו", "יומן · פתחו"],
    options: ["חסר מסמך", "שלישי", "חמישי", "שני הערבים"],
    labels: ["ביקשו ואישרו", "אישרו ופתחו", "בכל שלושת המקורות"],
    none: "אין ערב משותף", unknown: "חסר מידע",
    reveal: "פתרון לדוגמה · מה אפשר ללמוד מהפרוטוקול?",
    steps: [
      "בעצומה ביקשו את יום שלישי. המועצה אישרה את שני הערבים, ולכן יום שלישי מופיע בשני המסמכים.",
      "ביומן מופיע רק יום חמישי. זהו ערב שאושר ותועד בו ביצוע, אבל הוא לא נכלל בעצומה. אין ערב משותף לשלושת המקורות.",
      "החליפו את הרישום ביומן לשני הערבים. כעת שלושתם מציינים את יום שלישי. עדיין אין ראיה שהעצומה היא שהובילה להחלטה.",
    ],
    final: "איזה מסמך נוסף כדאי לחפש? בדקו אם בדיון שקדם להצבעה הסבירו חברי המועצה מדוע שינו את שעות הפתיחה.",
  },
  en: {
    heading: "Which evenings appear in all three records?",
    intro: "A fictional case for grades 6–8. Residents asked a library to open in the evening for one week. Compare their petition, the council decision and the signed opening log for that week.",
    task: "Choose the evenings recorded in each source. Predict which evenings residents requested, the council approved and the library actually opened. A missing document cannot tell us that the library was closed.",
    sources: ["Petition · requested", "Minutes · approved", "Log · opened"],
    options: ["Missing record", "Tuesday", "Thursday", "Both evenings"],
    labels: ["Requested and approved", "Approved and opened", "In all three records"],
    none: "No shared evening", unknown: "Missing evidence",
    reveal: "Worked example · What can the minutes tell us?",
    steps: [
      "The petition asks for Tuesday. The council approves both evenings, so Tuesday appears in both documents.",
      "The log lists Thursday alone. That opening was approved and recorded, but the petition never asked for Thursday. No evening appears in all three records.",
      "Change the log to both evenings. All three now mention Tuesday. We still cannot tell whether the petition prompted the decision.",
    ],
    final: "What would you look for next? Check the debate before the vote for a council member explaining why the hours changed.",
  },
  ar: {
    heading: "أيّ الأمسيات وردت في الوثائق الثلاث؟",
    intro: "حالة خيالية للصفوف من السادس إلى الثامن. طلب الأهالي فتح المكتبة مساءً خلال أسبوع محدد. لنقارن العريضة وقرار المجلس وسجلّ فتح المكتبة الموقّع لذلك الأسبوع.",
    task: "اختاروا الأمسيات الواردة في كل مصدر. توقّعوا متى طلب الأهالي فتح المكتبة ووافق المجلس وفُتحت المكتبة بالفعل. غياب وثيقة لا يثبت أن المكتبة كانت مغلقة.",
    sources: ["العريضة · الطلب", "المحضر · الموافقة", "السجلّ · الفتح"],
    options: ["وثيقة مفقودة", "الثلاثاء", "الخميس", "كلتا الأمسيتين"],
    labels: ["الطلب والموافقة", "الموافقة والفتح", "في الوثائق الثلاث"],
    none: "لا أمسية مشتركة", unknown: "الأدلة ناقصة",
    reveal: "مثال محلول · ماذا يخبرنا محضر الاجتماع؟",
    steps: [
      "طلب الأهالي في العريضة مساء الثلاثاء. وافق المجلس على الأمسيتين، لذا ورد الثلاثاء في الوثيقتين.",
      "يذكر السجلّ الخميس وحده. وافق المجلس على فتح المكتبة في تلك الأمسية وسُجّل فتحها، لكن العريضة لم تذكر الخميس. لا توجد أمسية مشتركة بين الوثائق الثلاث.",
      "غيّروا السجلّ ليشمل الأمسيتين. الآن يرد الثلاثاء في الوثائق الثلاث. لا نعرف بعد إن كانت العريضة هي التي دفعت المجلس إلى اتخاذ القرار.",
    ],
    final: "أين نبحث بعد ذلك؟ راجعوا النقاش الذي سبق التصويت بحثًا عن تفسير أحد أعضاء المجلس لسبب تغيير ساعات العمل.",
  },
  ru: {
    heading: "Какие вечера упомянуты во всех трёх документах?",
    intro: "Вымышленный пример для 6–8 классов. Жители попросили открыть библиотеку по вечерам на одну неделю. Сравните петицию, решение совета и подписанный журнал работы библиотеки за эту неделю.",
    task: "Выберите вечера из каждого источника. Сначала предположите, в какие вечера жители просили открыть библиотеку, совет дал согласие и библиотека открылась. Если документ утерян, это ещё не значит, что библиотека была закрыта.",
    sources: ["Петиция · просили", "Протокол · одобрили", "Журнал · открыли"],
    options: ["Нет документа", "Вторник", "Четверг", "Оба вечера"],
    labels: ["Просили и одобрили", "Одобрили и открыли", "Во всех трёх документах"],
    none: "Нет общего вечера", unknown: "Мало данных",
    reveal: "Разбор примера · Что можно узнать из протокола?",
    steps: [
      "В петиции указан вторник. Совет одобрил оба вечера, поэтому вторник есть в обоих документах.",
      "В журнале отмечен только четверг. В этот вечер библиотека открылась с согласия совета, но о четверге жители не просили. Общего вечера у трёх документов нет.",
      "Отметьте в журнале оба вечера. Теперь во всех трёх документах есть вторник. Мы всё ещё не знаем, повлияла ли петиция на решение.",
    ],
    final: "Где искать дальше? Проверьте, объяснял ли кто-то из членов совета причину смены расписания во время обсуждения перед голосованием.",
  },
};

// Each available record marks Tuesday (1), Thursday (2) or both (3).
// Two known disjoint records already rule out a shared night even if one is missing.
export function ArchiveLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [records, setRecords] = useState([1, 3, 2]);
  function common(...values: number[]) {
    const shared = values.reduce((mask, value) => value ? mask & value : mask, 3);
    if (!shared) return t.none;
    return values.includes(0) ? t.unknown : t.options[shared];
  }
  const [request, decision, log] = records;
  const results = [common(request, decision), common(decision, log), common(...records)];
  return <section id="archive-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      {t.sources.map((label, index) => <label key={label}>{label}
        <select id={id+"-"+index} disabled={!ready} value={records[index]} onChange={e => {
          const value = Number(e.target.value);
          setRecords(previous => previous.map((v, i) => i === index ? value : v));
        }}>
          {t.options.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
      </label>)}
    </div>
    <output htmlFor={records.map((_, i) => id+"-"+i).join(" ")} aria-live="polite" aria-atomic="true">
      {results.map((result, i) => <span key={t.labels[i]}>{t.labels[i]}<bdi>{result}</bdi></span>)}
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{t.final}</p>
    </details>
  </section>;
}
