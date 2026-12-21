"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "מי חסר בסקר על המים?",
    intro: "ביישוב דמיוני שואלים את כל 100 המשפחות אם לקיים סדנה לחיסכון במים. לכל משפחה תשובה אחת, בעד או נגד. בשכונת הגבעה גרות 40 משפחות ובעמק 60. אלה נתוני תרגול שהמצאנו.",
    task: "בגבעה 80% מהמשיבות בעד. נסו למצוא מצב שבו רוב המשיבות בעד, אבל עדיין אי אפשר לדעת אם יש רוב ביישוב. מה ישתנה אם כל המשפחות יענו?",
    hill: "תשובות מהגבעה מתוך 40", valley: "תשובות מהעמק מתוך 60", rate: "שיעור התמיכה בקרב המשיבות בעמק",
    votes: "בעד מתוך כלל המשיבות", missing: "משפחות שלא ענו", range: "מספר התומכות האפשרי מתוך 100",
    decisions: ["אין רוב גם אם כל מי שלא ענתה תתמוך.", "עדיין אי אפשר לקבוע אם יש רוב ביישוב.", "יש רוב גם אם כל מי שלא ענתה תתנגד."],
    reveal: "בדקו את החישוב ואת המסקנה",
    steps: [
      "כשמתקבלות 40 תשובות מהגבעה ו־15 מהעמק, ושיעור התמיכה בעמק הוא 20%, מקבלים 32 ועוד 3 תומכות. זה רוב של 35 מתוך 55 תשובות.",
      "חסרות 45 תשובות, כולן מהעמק. אם כולן נגד, יש 35 תומכות. אם כולן בעד, יש 80. צריך לפחות 51 לרוב, ולכן שתי התוצאות אפשריות.",
      "השאירו את האחוזים קבועים והגדילו את מספר התשובות מהעמק ל־60. כעת רק 44 מתוך 100 בעד. הממוצע הפשוט של 80% ו־20% מטעה כי השכונות שונות בגודלן.",
    ],
    final: "לפני שמפרסמים כותרת, ציינו מי ענה. איך אפשר להגיע גם למשפחות שלא קיבלו את הקישור לסקר?",
  },
  en: {
    heading: "Who is missing from the water survey?",
    intro: "A fictional town asks all 100 families whether to hold a water conservation workshop. Each family can vote yes or no once. Hill has 40 families and Valley has 60. All figures are invented for this exercise.",
    task: "On Hill, 80% of respondents vote yes. Can you find a majority among respondents while the result for the town is still uncertain? What changes if every family replies?",
    hill: "Hill replies out of 40", valley: "Valley replies out of 60", rate: "Yes votes among Valley respondents",
    votes: "Yes votes out of all replies", missing: "Families yet to reply", range: "Possible yes votes out of 100",
    decisions: ["Even if every remaining vote is yes, there is no majority.", "A town majority is still uncertain.", "Even if every remaining vote is no, there is a majority."],
    reveal: "Check the arithmetic and the conclusion",
    steps: [
      "Try 40 replies from Hill and 15 from Valley with 20% support in Valley. Add 32 yes votes to 3. That makes a majority of 35 out of 55 replies.",
      "All 45 missing replies are from Valley. If all vote no, support stays at 35. If all vote yes, it reaches 80. A majority needs 51, so either outcome is possible.",
      "Keep both percentages fixed and raise Valley replies to 60. Now just 44 out of 100 vote yes. Simply averaging 80% and 20% is misleading because the neighborhoods differ in size.",
    ],
    final: "Before writing a headline, say who replied. How might you reach families who never received the survey link?",
  },
  ar: {
    heading: "مَن غاب عن استطلاع المياه؟",
    intro: "تسأل بلدة خيالية كل أسرها المئة إن كانت تؤيد إقامة ورشة لترشيد استهلاك المياه. لكل أسرة صوت واحد بنعم أو لا. تسكن 40 أسرة في حي التل و60 في حي الوادي. الأرقام من وضعنا للتدريب.",
    task: "في حي التل تؤيد الورشة 80% من الأسر التي أجابت. هل يمكن أن تؤيدها أغلبية المشاركين من دون أن نعرف إن كانت أغلبية أسر البلدة تؤيدها؟ ماذا يتغيّر إذا أجابت كل الأسر؟",
    hill: "إجابات التل من أصل 40", valley: "إجابات الوادي من أصل 60", rate: "نسبة التأييد بين الأسر التي أجابت في الوادي",
    votes: "أصوات نعم من مجموع الإجابات", missing: "أسر لم تجب بعد", range: "العدد المحتمل لأصوات نعم من أصل 100",
    decisions: ["لن تتشكّل أغلبية حتى لو وافقت كل الأسر المتبقية.", "لا يمكن الجزم بعد بوجود أغلبية في البلدة.", "هناك أغلبية حتى لو رفضت كل الأسر المتبقية."],
    reveal: "تحقّقوا من الحساب والاستنتاج",
    steps: [
      "جرّبوا 40 إجابة من التل و15 من الوادي مع تأييد بنسبة 20% في الوادي. نجمع 32 صوتًا مؤيدًا و3 أصوات مؤيدة. نحصل على أغلبية من 35 صوتًا من أصل 55 إجابة.",
      "الأسر الـ45 التي لم تجب كلها من الوادي. إذا رفضت جميعها يبقى عدد المؤيدين 35، وإذا وافقت جميعها يصل إلى 80. نحتاج إلى 51 صوتًا لتشكيل أغلبية، لذا فالنتيجتان ممكنتان.",
      "ثبّتوا النسبتين وارفعوا عدد إجابات الوادي إلى 60. الآن توافق 44 أسرة فقط من أصل 100. المتوسط البسيط للنسبتين 80% و20% مضلّل لاختلاف عدد الأسر بين الحيّين.",
    ],
    final: "قبل كتابة العنوان، حدّدوا من أجاب. كيف يمكن الوصول إلى الأسر التي لم تتلقَّ رابط الاستطلاع؟",
  },
  ru: {
    heading: "Кто не ответил на опрос о воде?",
    intro: "В вымышленном посёлке у всех 100 семей спросили, стоит ли провести занятие об экономии воды. У каждой семьи один голос за или против. На Холме живут 40 семей, в Долине — 60. Все данные придуманы для упражнения.",
    task: "На Холме за занятие высказались 80% ответивших семей. Может ли большинство участников быть за, пока мнение большинства семей посёлка ещё неизвестно? Что изменится, если ответят все?",
    hill: "Ответы с Холма из 40", valley: "Ответы из Долины из 60", rate: "Доля голосов за среди ответивших в Долине",
    votes: "Голоса за среди всех ответов", missing: "Сколько семей ещё не ответили", range: "Возможное число голосов за из 100",
    decisions: ["Даже если все остальные проголосуют за, большинства не будет.", "Пока неизвестно, есть ли большинство в посёлке.", "Даже если все остальные проголосуют против, большинство уже есть."],
    reveal: "Проверьте расчёт и вывод",
    steps: [
      "Выберите 40 ответов с Холма и 15 из Долины при поддержке 20% в Долине. К 32 голосам за прибавим 3. Получается большинство среди ответивших — 35 из 55.",
      "Все 45 семей, которые ещё не ответили, живут в Долине. Если все они против, останется 35 голосов за. Если все за, будет 80. Для большинства нужен 51 голос, так что возможны оба исхода.",
      "Оставьте доли прежними и увеличьте число ответов из Долины до 60. Теперь за только 44 семьи из 100. Простое среднее между 80% и 20% вводит в заблуждение, ведь в районах разное число семей.",
    ],
    final: "Прежде чем писать заголовок, уточните, кто ответил. Как связаться с семьями, которым не пришла ссылка на опрос?",
  },
};

export function SurveyLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [hill, setHill] = useState(40);
  const [valley, setValley] = useState(15);
  const [rate, setRate] = useState(20);
  const replies = hill + valley;
  const yes = (80 * hill + rate * valley) / 100;
  const missing = 100 - replies;
  const maximum = yes + missing;
  const conclusion = maximum <= 50 ? 0 : yes > 50 ? 2 : 1;
  return <section id="survey-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      <label>{t.hill}
        <select id={id+"-hill"} disabled={!ready} value={hill} onChange={e => setHill(Number(e.target.value))}>
          {[10,20,40].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.valley}
        <select id={id+"-valley"} disabled={!ready} value={valley} onChange={e => setValley(Number(e.target.value))}>
          {[15,30,60].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.rate}
        <select id={id+"-rate"} disabled={!ready} value={rate} onChange={e => setRate(Number(e.target.value))}>
          {[20,40,60].map(n => <option key={n} value={n}>{n}%</option>)}
        </select>
      </label>
    </div>
    <output htmlFor={id+"-hill "+id+"-valley "+id+"-rate"} aria-live="polite" aria-atomic="true">
      <span>{t.votes}<bdi dir="ltr">{yes} / {replies}</bdi></span>
      <span>{t.missing}<bdi>{missing}</bdi></span>
      <span>{t.range}<bdi dir="ltr">{missing ? yes+"–"+maximum : yes}</bdi></span>
      <span>{t.decisions[conclusion]}</span>
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p>{t.final}</p>
    </details>
  </section>;
}
