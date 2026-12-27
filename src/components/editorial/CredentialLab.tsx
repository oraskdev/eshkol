"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import choices from "./AudienceLab.module.css";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    title: "האם אפשר לספור אנשים לפי מספר התעודות?",
    intro: "במילווקי הוענקו 1,191 תוארי בוגר, 334 תוארי מוסמך, 70 תוארי דוקטור ו־23 תארים קצרים (Associate). נוסף עליהם הוענקו 82 תעודות בלימודי המשך. חברו את ארבע קבוצות התארים לפני שתוסיפו את התעודות.",
    model: "בניסוי דמיוני כל אדם מקבל לכל היותר תואר אחד ותעודה אחת. בחרו כמה ממקבלי התעודות קיבלו גם תואר. נסו לחזות כמה אנשים שונים יש בכל מקרה.",
    label: "מי קיבל גם תואר וגם תעודה?",
    options: ["אף אחד", "25 אנשים", "כל 82 מקבלי התעודות"],
    degrees: "תארים", awards: "תארים ותעודות יחד", only: "מקבלי תעודה בלבד", people: "אנשים שונים בדוגמה",
    task: "איך ייתכן שאותו מספר תעודות מתאים לכמה תשובות?",
    answer: "מי שקיבל גם תואר וגם תעודה כבר נספר בקבוצת התארים. אם יש 25 כאלה, רק 57 מקבלי תעודות מצטרפים לספירה. כך מקבלים 1,675 אנשים. כדי לדעת כמה אנשים קיבלו בפועל תואר או תעודה, צריך נתון נפרד שסופר כל אדם פעם אחת.",
  },
  en: {
    title: "Can you count people by counting credentials?",
    intro: "Milwaukee awarded 1,191 bachelor’s, 334 master’s, 70 doctoral and 23 associate degrees. It also awarded 82 graduate certificates. Add the four degree groups before including the certificates.",
    model: "Imagine each person can receive at most one degree and one certificate. Choose how many certificate recipients also earned a degree. Predict the number of distinct people in each case.",
    label: "Who received both a degree and a certificate?",
    options: ["Nobody", "25 people", "All 82 certificate recipients"],
    degrees: "Degrees", awards: "Degrees and certificates", only: "Certificate only", people: "Distinct people in this example",
    task: "How can the same award totals give different headcounts?",
    answer: "Someone with both awards already counts in the degree group. If 25 people earned both, only 57 certificate recipients join the count, giving 1,675 people. To establish the actual headcount, look for a separate figure that counts every recipient once.",
  },
  ar: {
    title: "هل يكفي عدّ المؤهلات لمعرفة عدد الأشخاص؟",
    intro: "منحت الجامعة في ميلووكي 1,191 درجة بكالوريوس و334 درجة ماجستير و70 درجة دكتوراه و23 درجة جامعية متوسطة. ومنحت أيضًا 82 شهادة دراسات عليا. اجمع أعداد الدرجات الأربع قبل إضافة الشهادات.",
    model: "تخيّل أن كل شخص يحصل على درجة واحدة على الأكثر وشهادة واحدة على الأكثر. اختر عدد الحاصلين على شهادة ودرجة معًا. توقّع عدد الأشخاص المختلفين في كل حالة.",
    label: "من حصل على درجة وشهادة معًا؟",
    options: ["لا أحد", "25 شخصًا", "جميع الحاصلين على الشهادات وعددهم 82"],
    degrees: "الدرجات", awards: "الدرجات والشهادات معًا", only: "حصلوا على شهادة فقط", people: "عدد الأشخاص في المثال دون تكرار",
    task: "كيف يختلف عدد الأشخاص مع ثبات عدد المؤهلات؟",
    answer: "من حصل على الاثنين محسوب أصلًا ضمن الحاصلين على الدرجات. إذا حصل 25 شخصًا على الاثنين، نضيف 57 شخصًا فقط فيصبح المجموع 1,675 شخصًا. لمعرفة العدد الفعلي نحتاج إلى إحصاء مستقل يحسب كل شخص مرة واحدة.",
  },
  ru: {
    title: "Можно ли узнать число людей по числу выданных документов?",
    intro: "В Милуоки присудили 1 191 степень бакалавра, 334 степени магистра, 70 докторских степеней и 23 степени по короткой программе Associate. Ещё выдали 82 сертификата по программам для выпускников вузов. Сначала сложите числа по четырём видам степеней.",
    model: "Допустим, каждый человек может получить не более одной степени и одного сертификата. Выберите, сколько обладателей сертификата получили ещё и степень. Попробуйте заранее назвать число разных людей в каждом случае.",
    label: "Кто получил и степень, и сертификат?",
    options: ["Никто", "25 человек", "Все 82 обладателя сертификатов"],
    degrees: "Степени", awards: "Степени и сертификаты вместе", only: "Только сертификат", people: "Разных людей в примере",
    task: "Почему при том же числе документов меняется число людей?",
    answer: "Те, кто получил оба документа, уже учтены в группе со степенью. Если таких людей 25, прибавить нужно лишь 57 обладателей сертификата. Получится 1 675 человек. Чтобы узнать реальное число получателей, нужен отдельный подсчёт, где каждый человек учтён один раз.",
  },
};

const degrees = 1191 + 334 + 70 + 23;
const certificates = 82;

export function CredentialLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [both, setBoth] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const only = certificates - both;
  return (
    <section className={styles.lab} id="credential-lab">
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <p>{t.model}</p>
      <fieldset className={choices.scenarios} disabled={!ready}>
        <legend>{t.label}</legend>
        {[0, 25, certificates].map((n, i) => (
          <label key={n}>
            <input type="radio" name="credential-overlap" value={n}
              checked={both === n} onChange={() => setBoth(n)} />
            <span>{t.options[i]}</span>
          </label>
        ))}
      </fieldset>
      <output aria-live="polite" aria-atomic="true">
        <span>{t.degrees}<bdi dir="ltr">{degrees}</bdi></span>
        <span>{t.awards}<bdi dir="ltr">{degrees + certificates}</bdi></span>
        <span>{t.only}<bdi dir="ltr">{certificates} − {both} = {only}</bdi></span>
        <span>{t.people}<bdi dir="ltr">{degrees} + {only} = {degrees + only}</bdi></span>
      </output>
      <details><summary>{t.task}</summary><p>{t.answer}</p></details>
    </section>
  );
}
