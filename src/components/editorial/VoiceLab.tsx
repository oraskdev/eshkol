"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "מי מדבר כאן ואיזו טענה אפשר לבדוק?",
    intro: "תרגיל לכיתות ו׳–ח׳. שלושת הקטעים הומצאו לתרגול ואינם ציטוטים מהספר שבכתבה. בחרו לכל טענה את המקור שמספק לה עדות ישירה.",
    texts: [
      "הודעת התחנה · החל מיום שני תצא הרכבת מרציף 4 עקב עבודות ברציף 2.",
      "ריאיון עם הסופרת · בטיוטה הראשונה השארתי את הגיבורה בבית. אחרי ביקור בתחנה העברתי לשם את הסצנה.",
      "הגיבורה ברומן · כשהגעתי לרציף, שמעתי את השעון לוחש את שמי.",
    ],
    claims: ["הדמות שמעה לחישה", "פורסם שינוי ברציף", "הסופרת שינתה את הטיוטה"],
    options: ["בחרו מקור", "הודעה", "ריאיון", "רומן"],
    labels: ["הלחישה", "השינוי ברציף", "עריכת הטיוטה"],
    feedback: [
      ["מי חווה את הרגע?", "ההודעה עוסקת בנסיעה.", "מי ביקרה ומי שמעה?", "נכון. הדמות מתארת את החוויה."],
      ["מי מודיע לנוסעים?", "נכון. התחנה פרסמה את התוכנית.", "ביקור בתחנה אינו הודעה לנוסעים.", "הדמות לא מציינת מספר רציף."],
      ["מי מכירה את שתי הגרסאות?", "התחנה מדווחת על עבודות.", "נכון. הסופרת משווה שתי גרסאות.", "אפשר לקרוא כאן רק את הנוסח הסופי."],
    ],
    reveal: "פתרון · מה עדיין חסר לנו?",
    steps: [
      "הרומן מעיד על מה שהדמות מספרת ששמעה. המילה ״אני״ בסיפור אינה הופכת את החוויה לזיכרון של הסופרת.",
      "ההודעה מעידה שתוכנן מעבר מרציף 2 לרציף 4. כדי לדעת מאיזה רציף יצאה הרכבת בפועל נבדוק ביומן היציאות של יום שני.",
      "בריאיון הסופרת מתארת את השינוי. אפשר להשוות בין טיוטות מתוארכות כדי לבדוק את דבריה.",
    ],
    final: "חזרו לכתבה. איזה מקור יכול לאשר בחירה ברשימת ספרים? איזה מקור נוסף דרוש לבדיקת פרט היסטורי בעלילה?",
  },
  en: {
    heading: "Who is speaking, and what can we verify?",
    intro: "Grades 6–8. These three passages were invented for this exercise. None comes from the book in the report. Choose the source that gives direct evidence for each claim.",
    texts: [
      "Station notice · Starting Monday the train will leave from platform 4 while work takes place on platform 2.",
      "Author interview · In my first draft I left the girl at home. After visiting the station I moved the scene there.",
      "Girl in the novel · As I reached the platform, I heard the clock whisper my name.",
    ],
    claims: ["The girl heard a whisper", "A platform change was announced", "The author revised the draft"],
    options: ["Choose a source", "Notice", "Interview", "Novel"],
    labels: ["Whisper", "Platform change", "Revision"],
    feedback: [
      ["Who experienced it?", "The notice concerns travel.", "Who visited and who heard?", "Yes. The girl describes the sound."],
      ["Who informs passengers?", "Yes. The station announced a plan.", "A visit is no announcement.", "The girl gives no platform number."],
      ["Who knows both versions?", "The station reports repairs.", "Yes. The author compares two versions.", "We see only the final text here."],
    ],
    reveal: "Worked answers · What evidence is still missing?",
    steps: [
      "The novel tells us what the girl says she heard. The word “I” in a story does not turn her experience into the author’s memory.",
      "The notice documents the plan to switch from platform 2 to 4. Check Monday’s departure log to find out which platform the train actually used.",
      "The author describes the change in the interview. Compare dated drafts to check that account.",
    ],
    final: "Return to the report. Which source could confirm a place on a book list? What other source would you need to check a historical detail in the plot?",
  },
  ar: {
    heading: "من يتحدث وما الذي يمكن التحقق منه؟",
    intro: "للصفوف من السادس إلى الثامن. المقاطع الثلاثة من تأليفنا لهذا التمرين ولا تقتبس من الكتاب المذكور في الخبر. اختاروا المصدر الذي يقدم دليلًا مباشرًا على كل عبارة.",
    texts: [
      "إعلان المحطة · ابتداءً من يوم الاثنين سيغادر القطار من الرصيف 4 بسبب أعمال في الرصيف 2.",
      "مقابلة مع الكاتبة · في المسودة الأولى تركت الفتاة في البيت. بعد زيارة المحطة نقلت المشهد إليها.",
      "الفتاة في الرواية · عندما وصلت إلى الرصيف سمعت الساعة تهمس باسمي.",
    ],
    claims: ["سمعت الفتاة همسًا", "أُعلن عن تغيير الرصيف", "عدّلت الكاتبة المسودة"],
    options: ["اختاروا مصدرًا", "الإعلان", "المقابلة", "الرواية"],
    labels: ["الهمس", "تغيير الرصيف", "تعديل المسودة"],
    feedback: [
      ["من عاش اللحظة؟", "الإعلان يتعلق بالسفر.", "من زارت المحطة ومن سمعت؟", "صحيح. تصف الفتاة الصوت."],
      ["من يخبر المسافرين؟", "صحيح. أعلنت المحطة عن الخطة.", "الزيارة ليست إعلانًا للركاب.", "لم تذكر الفتاة رقم الرصيف."],
      ["من يعرف النسختين؟", "تتحدث المحطة عن أعمال الصيانة.", "صحيح. تقارن الكاتبة بين نسختين.", "نقرأ هنا النص النهائي فقط."],
    ],
    reveal: "الحل · ما الدليل الذي ما زلنا نحتاج إليه؟",
    steps: [
      "تخبرنا الرواية بما تقول الفتاة إنها سمعته. استعمال ضمير المتكلم لا يجعل هذه التجربة من ذكريات الكاتبة.",
      "يوثّق الإعلان نية الانتقال من الرصيف 2 إلى الرصيف 4. لمعرفة الرصيف الذي غادر منه القطار فعلًا نراجع سجلّ المغادرة ليوم الاثنين.",
      "تصف الكاتبة التعديل في المقابلة. يمكن مقارنة مسودات مؤرخة للتحقق من كلامها.",
    ],
    final: "عودوا إلى الخبر. أي مصدر يؤكد إدراج كتاب في قائمة؟ وما المصدر الإضافي اللازم للتحقق من تفصيل تاريخي في الرواية؟",
  },
  ru: {
    heading: "Кто говорит и что можно проверить?",
    intro: "Задание для 6–8 классов. Все три отрывка придуманы для упражнения. В них нет цитат из книги, упомянутой в статье. Выберите прямой источник для каждого утверждения.",
    texts: [
      "Объявление на станции · С понедельника поезд будет отправляться с платформы 4 из-за ремонта на платформе 2.",
      "Интервью с писательницей · В первом черновике я оставила девочку дома. После поездки на станцию я перенесла действие туда.",
      "Героиня романа · Когда я вышла на платформу, я услышала, как часы шепчут моё имя.",
    ],
    claims: ["Девочка услышала шёпот", "Объявили о смене платформы", "Писательница изменила черновик"],
    options: ["Выберите источник", "Объявление", "Интервью", "Роман"],
    labels: ["Шёпот", "Смена платформы", "Правка текста"],
    feedback: [
      ["Кто это пережил?", "В объявлении речь о поездке.", "Кто посетил станцию, а кто услышал шёпот?", "Верно. Девочка описывает звук."],
      ["Кто сообщает пассажирам?", "Верно. Станция объявила о плане.", "Визит не подтверждает объявление.", "Девочка не назвала номер платформы."],
      ["Кто знает обе версии?", "Станция сообщает о ремонте.", "Верно. Писательница сравнила две версии.", "Здесь виден только итоговый текст."],
    ],
    reveal: "Разбор ответов · Каких доказательств ещё не хватает?",
    steps: [
      "Из романа мы узнаём, что, по словам героини, она услышала. Рассказ от первого лица сам по себе не делает этот эпизод воспоминанием писательницы.",
      "Объявление подтверждает план перенести отправление с платформы 2 на платформу 4. Чтобы узнать, откуда действительно ушёл поезд, проверьте журнал отправлений за понедельник.",
      "В интервью писательница описывает правку. Сравните черновики с датами, чтобы проверить её слова.",
    ],
    final: "Вернитесь к статье. Где проверить, включили ли книгу в список? Какой ещё источник нужен для проверки исторической детали в романе?",
  },
};

export function VoiceLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [answers, setAnswers] = useState([0, 0, 0]);
  return <section id="voice-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    {t.texts.map(text => <p key={text}>{text}</p>)}
    <div className={styles.controls}>
      {t.claims.map((label, index) => <label key={label}>{label}
        <select id={id+"-"+index} disabled={!ready} value={answers[index]} onChange={e => {
          const value = Number(e.target.value);
          setAnswers(previous => previous.map((v, i) => i === index ? value : v));
        }}>
          {t.options.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
      </label>)}
    </div>
    <output htmlFor={answers.map((_, i) => id+"-"+i).join(" ")} aria-live="polite" aria-atomic="true">
      {answers.map((answer, i) => <span key={t.labels[i]}>{t.labels[i]}<bdi>{t.feedback[i][answer]}</bdi></span>)}
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{t.final}</p>
    </details>
  </section>;
}
