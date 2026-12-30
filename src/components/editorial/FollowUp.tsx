"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { followUpTitle } from "@/lib/editorial/news-activities";
import styles from "./ClassroomLab.module.css";

const copy = {
  he: {
    intro: "במעקב חשוב לדעת למי פנו ומי ענה. בתרגיל דמיוני על ביקור בספרייה, כל מוזמן יכול לענות פעם אחת אם הגיע או לא.",
    rounds: ["הזמנה", "סבב ראשון", "אחרי תזכורת"],
    records: ["במועדון 60 חברים. רק 40 הוזמנו ואליהם נשלח השאלון.", "24 השיבו. מתוכם 18 דיווחו שהגיעו.", "עוד 6 השיבו. מתוכם 2 דיווחו שהגיעו."],
    questions: ["מה היה שיעור המענה בסבב הראשון בקרב המוזמנים?", "איזה אחוז מהמשיבים בסבב הראשון דיווחו שהגיעו?", "איזה שבר מייצג את שיעור המבקרים בקרב כל המשיבים אחרי התזכורת?", "בהנחה שהתשובות מדויקות, כמה מהמוזמנים יכלו להגיע בסך הכול?"],
    reasons: ["24 מתוך 40 מוזמנים ענו. ל־20 חברים לא נשלח שאלון ולכן הם מחוץ לחישוב.", "18 מתוך 24 משיבים הם שלושה רבעים. עוד לא ידוע מה עשו יתר המוזמנים.", "נוסיף 2 מבקרים ל־18 ועוד 6 תשובות ל־24. מספר המבקרים שדווח עליהם גדל, אבל חלקם בקרב המשיבים ירד לשני שלישים.", "20 דיווחו שהגיעו ו־10 שלא הגיעו. עוד 10 לא ענו. ייתכן שאיש מהם לא הגיע וייתכן שכולם הגיעו."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Who was asked and who replied? In this fictional library visit survey, each invited member can answer once, saying whether they attended.",
    rounds: ["Invitation", "First round", "After a reminder"],
    records: ["The club has 60 members. Only 40 were invited and sent the survey.", "24 replied. Of those, 18 said they attended.", "6 more replied. Of those, 2 said they attended."],
    questions: ["What percentage of invitees replied in the first round?", "What percentage of first-round respondents said they attended?", "Which fraction represents attendance among all respondents after the reminder?", "Assuming accurate replies, how many invitees could have attended in total?"],
    reasons: ["24 of 40 invitees replied. The 20 members who never received the survey are outside this calculation.", "18 of 24 respondents is three quarters. We still lack answers from the other invitees.", "Add 2 visitors to 18 and 6 replies to 24. The reported visitor count rose while the share among respondents fell to two thirds.", "20 said yes and 10 said no. We have 10 unanswered invitations. Anywhere from none to all 10 of those people could have attended."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "No answer yet",
  },
  ar: {
    intro: "من تلقّى الاستبيان ومن أجاب؟ في هذا التمرين الخيالي عن زيارة المكتبة، يمكن لكل مدعو أن يجيب مرة واحدة ويحدّد إن كان قد حضر.",
    rounds: ["الدعوة", "الجولة الأولى", "بعد التذكير"],
    records: ["في النادي 60 عضوًا. تلقّى 40 منهم فقط دعوة للزيارة واستبيانًا عنها.", "أجاب 24 شخصًا، وقال 18 منهم إنهم حضروا.", "أجاب 6 أشخاص آخرون، وقال اثنان منهم إنهما حضرا."],
    questions: ["ما نسبة من أجابوا في الجولة الأولى من بين المدعوين؟", "ما نسبة من قالوا إنهم حضروا من بين المجيبين في الجولة الأولى؟", "أي كسر يمثّل نسبة الحضور بين جميع المجيبين بعد التذكير؟", "إذا كانت الإجابات دقيقة، فما النطاق الممكن لعدد الحاضرين من بين المدعوين؟"],
    reasons: ["أجاب 24 من أصل 40 مدعوًا. نستبعد الأعضاء العشرين الذين لم يتلقّوا الاستبيان.", "يمثّل 18 من أصل 24 ثلاثة أرباع المجيبين. لا نعرف بعد إن كان بقية المدعوين قد حضروا.", "نضيف زائرين إلى 18 وست إجابات إلى 24. زاد عدد من أفادوا بالحضور، لكن نسبتهم بين المجيبين تراجعت إلى الثلثين.", "أجاب 20 بنعم و10 بلا. لم يجب 10 مدعوين. ربما لم يحضر أي منهم وربما حضروا جميعًا."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع الإجابة", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "Кого спросили и кто ответил? В этой вымышленной задаче о посещении библиотеки каждый приглашённый может один раз сообщить, был ли он на встрече.",
    rounds: ["Приглашение", "Первый опрос", "После напоминания"],
    records: ["В клубе 60 человек. Только 40 из них получили приглашение и анкету.", "Ответили 24 человека. Из них 18 сообщили, что пришли.", "Ответили ещё 6 человек. Из них двое сообщили, что пришли."],
    questions: ["Какой процент приглашённых ответил до напоминания?", "Какой процент ответивших в первом опросе сообщил, что пришёл?", "Какая дробь показывает долю посетителей среди всех ответивших после напоминания?", "Если ответы точны, сколько приглашённых могло прийти за всё время?"],
    reasons: ["Ответили 24 из 40 приглашённых. Остальные 20 членов клуба не получали анкету, поэтому их не учитываем.", "18 из 24 ответивших составляют три четверти. Как поступили остальные приглашённые, пока неизвестно.", "К 18 посетителям прибавим двоих, а к 24 ответам ещё 6. Число сообщивших о посещении выросло, а их доля среди ответивших снизилась до двух третей.", "20 человек ответили «да», а 10 ответили «нет». Ещё 10 не ответили. Из них могли прийти все десять или никто."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Начать заново", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

const choices = [
  ["40%", "60%", "75%", "90%"],
  ["45%", "60%", "70%", "75%"],
  ["20/30", "18/24", "20/40", "2/6"],
  ["18–24", "20–40", "20–30", "30–40"],
];
const key = [1, 3, 0, 2];

export function FollowUp({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const correct = (id: number) => answers[id] === String(key[id]);
  return <section id="follow-up" tabIndex={-1} className={styles.lab} aria-labelledby="follow-up-title">
    <h2 id="follow-up-title">{followUpTitle[locale]}</h2>
    <p>{t.intro}</p>
    <dl className={styles.records}>{t.records.map((record, i) => <div key={i}>
      <dt>{t.rounds[i]}</dt><dd>{record}</dd>
    </div>)}</dl>
    <div className={styles.evidence}>
      {t.questions.map((question, id) => <label key={id}>
        {question}
        <select dir={answers[id] ? "ltr" : undefined} value={answers[id] ?? ""} onChange={event => {
          setAnswers({...answers, [id]: event.target.value});
          setChecked(false);
        }}>
          <option value="">{t.pick}</option>
          {choices[id].map((value, i) => <option dir="ltr" value={i} key={value}>{value}</option>)}
        </select>
        {checked && <span>{!answers[id] ? t.missing : correct(id) ? t.right : t.retry}</span>}
      </label>)}
    </div>
    <div className={styles.actions}>
      <button type="button" onClick={() => setChecked(true)}>{t.check}</button>
      <button type="button" onClick={() => { setAnswers({}); setChecked(false); }}>{t.reset}</button>
    </div>
    <div role="status" aria-atomic="true">{checked && <strong>{t.score} · <bdi dir="ltr">{t.questions.filter((_,i) => correct(i)).length} / 4</bdi></strong>}</div>
    <details><summary>{t.key}</summary>
      <ol>{key.map((value, i) => <li key={i}><strong dir="ltr">{choices[i][value]}</strong> · {t.reasons[i]}</li>)}</ol>
    </details>
  </section>;
}
