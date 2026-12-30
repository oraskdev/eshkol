"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { archiveEvidenceTitle } from "@/lib/editorial/news-activities";
import styles from "./ClassroomLab.module.css";

const copy = {
  en: {
    intro: "A fictional school council is planning a garden. Read the three records. For each question, choose the most direct evidence or say when the file cannot tell us.",
    sources: ["Speech, 3 May", "Voting record, 6 May", "Photo, 9 May", "Insufficient evidence"],
    records: ["Maya says she supports a garden with two beds.", "The amended plan has one bed. Maya votes against it. It passes by four votes to three.", "A dated photo shows a single empty bed in the schoolyard."],
    questions: ["What did Maya say she supported?", "How did Maya vote on the amended plan?", "What was visible in the schoolyard on 9 May?", "Why did Maya vote against the plan?"],
    reasons: ["Her speech describes the original two-bed plan.", "The record says Maya voted against the amended plan. The majority result alone cannot tell us Maya’s vote.", "The photo captures one moment. It cannot tell us who built the bed.", "The change in the plan is a clue. Look for a statement by Maya explaining her vote before attributing a motive."],
    pick: "Choose a source", check: "Check my choices", reset: "Try again", score: "Correct choices", key: "Answers and reasoning", right: "Correct", retry: "Check this again", missing: "No choice yet",
  },
  he: {
    intro: "מועצת תלמידים בבית ספר דמיוני מתכננת גינה. קראו את שלושת המסמכים. לכל שאלה בחרו את המקור שמספק את הראיה הישירה ביותר, או ציינו שאין די מידע בתיק.",
    sources: ["נאום, 3 במאי", "רישום ההצבעה, 6 במאי", "תצלום, 9 במאי", "אין די מידע"],
    records: ["מאיה אומרת שהיא תומכת בגינה עם שתי ערוגות.", "בתוכנית המתוקנת יש ערוגה אחת. מאיה מצביעה נגד. התוכנית מתקבלת בארבעה קולות מול שלושה.", "בתצלום מתוארך נראית ערוגה אחת ריקה בחצר בית הספר."],
    questions: ["באיזו הצעה אמרה מאיה שהיא תומכת?", "איך הצביעה מאיה על התוכנית המתוקנת?", "מה היה אפשר לראות בחצר ב־9 במאי?", "מדוע הצביעה מאיה נגד התוכנית?"],
    reasons: ["בנאום מאיה מתייחסת להצעה המקורית שכללה שתי ערוגות.", "ברישום כתוב שמאיה הצביעה נגד התוכנית המתוקנת. מתוצאת הרוב לבדה אי אפשר לדעת איך הצביעה מאיה.", "התצלום מתעד רגע אחד. הוא אינו מגלה מי הכין את הערוגה.", "השינוי בתוכנית הוא רמז. לפני שמייחסים למאיה מניע, כדאי לחפש הסבר שלה להצבעה."],
    pick: "בחירת מקור", check: "בדיקת התשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "תשובות ונימוקים", right: "נכון", retry: "כדאי לבדוק שוב", missing: "טרם נבחרה תשובה",
  },
  ar: {
    intro: "يخطط مجلس طلاب في مدرسة خيالية لإنشاء حديقة. اقرأ الوثائق الثلاث. اختر لكل سؤال المصدر الذي يقدم الدليل الأكثر مباشرة، أو بيّن أن المعلومات لا تكفي.",
    sources: ["خطاب، 3 مايو", "سجل التصويت، 6 مايو", "صورة، 9 مايو", "المعلومات غير كافية"],
    records: ["تقول مايا إنها تؤيد إنشاء حديقة فيها حوضان للزراعة.", "تضم الخطة المعدلة حوضًا واحدًا. تصوّت مايا ضدها. تُقرّ الخطة بأربعة أصوات مقابل ثلاثة.", "تُظهر صورة مؤرخة حوضًا واحدًا فارغًا في ساحة المدرسة."],
    questions: ["أي اقتراح قالت مايا إنها تؤيده؟", "كيف صوّتت مايا على الخطة المعدلة؟", "ماذا أمكن رؤيته في الساحة يوم 9 مايو؟", "لماذا صوّتت مايا ضد الخطة؟"],
    reasons: ["يتناول خطابها الاقتراح الأصلي الذي يضم حوضين.", "يذكر السجل أن مايا صوّتت ضد الخطة المعدّلة. نتيجة التصويت الإجمالية وحدها لا تكشف صوت مايا.", "توثّق الصورة لحظة محددة ولا تكشف من أعدّ الحوض.", "تعديل الخطة قرينة. قبل أن ننسب إلى مايا دافعًا، نبحث عن تصريح لها تشرح فيه تصويتها."],
    pick: "اختر مصدرًا", check: "تحقق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات وأسبابها", right: "صحيح", retry: "راجع اختيارك", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "В вымышленной школе ученический совет планирует разбить огород. Изучите три документа. Для каждого вопроса выберите самый прямой источник или укажите, что данных недостаточно.",
    sources: ["Выступление 3 мая", "Протокол 6 мая", "Фотография 9 мая", "Мало данных"],
    records: ["Майя говорит, что поддерживает идею огорода с двумя грядками.", "В новом плане одна грядка. Майя голосует против. План принимают четырьмя голосами против трёх.", "На датированном снимке школьного двора видна одна пустая грядка."],
    questions: ["Какую идею поддержала Майя в своём выступлении?", "Как Майя проголосовала по новому плану?", "Что можно было увидеть во дворе 9 мая?", "Почему Майя проголосовала против плана?"],
    reasons: ["В выступлении речь идёт о первом плане с двумя грядками.", "В протоколе указано, что Майя голосовала против. Общий итог не показывает, как голосовала Майя.", "Снимок фиксирует один момент. По нему нельзя узнать, кто сделал грядку.", "Изменение плана даёт подсказку. Прежде чем делать вывод о мотивах Майи, стоит найти её собственное объяснение."],
    pick: "Выберите источник", check: "Проверить ответы", reset: "Попробовать снова", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

const order = [1, 3, 0, 2];

export function ArchiveEvidence({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const correct = (id: number) => answers[id] === String(id);
  return <section id="archive-evidence" className={styles.lab} aria-labelledby="archive-evidence-title">
    <h2 id="archive-evidence-title">{archiveEvidenceTitle[locale]}</h2>
    <p>{t.intro}</p>
    <dl className={styles.records}>{t.records.map((record, i) => <div key={i}>
      <dt>{t.sources[i]}</dt><dd>{record}</dd>
    </div>)}</dl>
    <div className={styles.evidence}>
      {order.map(id => <label key={id}>
        {t.questions[id]}
        <select value={answers[id] ?? ""} onChange={event => {
          setAnswers({...answers, [id]: event.target.value});
          setChecked(false);
        }}>
          <option value="">{t.pick}</option>
          {t.sources.map((source, i) => <option value={i} key={i}>{source}</option>)}
        </select>
        {checked && <span>{!answers[id] ? t.missing : correct(id) ? t.right : t.retry}</span>}
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={() => setChecked(true)}>{t.check}</button>
      <button type="button" onClick={() => { setAnswers({}); setChecked(false); }}>{t.reset}</button>
    </div>
    <div role="status" aria-atomic="true">{checked && <strong>{t.score} · <bdi>{order.filter(correct).length} / 4</bdi></strong>}</div>
    <details><summary>{t.key}</summary>
      <ol>{order.map(id => <li key={id}><strong>{t.sources[id]}</strong> · {t.reasons[id]}</li>)}</ol>
    </details>
  </section>;
}
