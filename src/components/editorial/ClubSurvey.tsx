import { VoteLab } from "./VoteLab";
import type { Locale } from "@/lib/i18n/config";
import styles from "./CountingReaders.module.css";

const survey = {
  he: {
    heading: "סקר המועדונים · איזו כותרת אפשר לפרסם?",
    prompt: "כל אחד מ־16 חברי המועדונים קיבל קול אחד. עשרה ענו לסקר על סיור במוזיאון. שמונה תמכו ושניים התנגדו. בחרו כותרת ופתחו אותה כדי לבדוק את הנימוק.",
    choices: [
      ["80% מכלל החברים תמכו בסיור", "חילקתם 8 ב־10. זה שיעור התמיכה בקרב המשיבים. מתוך כלל החברים רק 8 מתוך 16 הביעו תמיכה בסקר."],
      ["רוב המשיבים תמכו בסיור", "נכון. שמונה מתוך עשרה הם יותר ממחצית. כדי לדווח על רוב בקרב כל החברים דרושים לפחות תשעה תומכים."],
      ["שישה חברים התנגדו לסיור", "שישה לא השיבו. אי אפשר להסיק מהשתיקה שלהם מה עמדתם. רק שניים סימנו התנגדות."],
    ],
    task: "מהו הטווח האפשרי של מספר התומכים אם גם ששת החברים האחרים יענו?",
    solution: "בדיקת גבולות",
    answer: "אם כולם יתנגדו יישארו 8 תומכים. אם כולם יתמכו יהיו 14. די בתשובה חיובית אחת נוספת כדי להגיע ל־9 מתוך 16, רוב של כלל החברים.",
  },
  en: {
    heading: "Club poll · Which headline can we publish?",
    prompt: "Each of the 16 club members had one vote on a museum trip. Ten replied. Eight voted yes and two voted no. Choose a headline and open it to check your reasoning.",
    choices: [
      ["80% of all members backed the trip", "Dividing 8 by 10 gives the share of respondents who voted yes. Of all 16 members, only 8 have expressed support in the poll."],
      ["Most respondents backed the trip", "Correct. Eight out of ten is more than half. A majority of the whole group would require at least nine votes in favour."],
      ["Six members opposed the trip", "Six members did not reply. Silence tells us nothing about their preferences. Only two voted against the trip."],
    ],
    task: "How many supporters could there be if the other six members also vote?",
    solution: "Check the limits",
    answer: "If all six vote no, support stays at 8. If all six vote yes, it reaches 14. Just one more yes gives 9 out of 16, a majority of all members.",
  },
  ar: {
    heading: "استطلاع الناديين · أي عنوان يمكننا نشره؟",
    prompt: "لكل عضو من الأعضاء الستة عشر صوت واحد في استطلاع حول زيارة متحف. أجاب عشرة أشخاص، فوافق ثمانية ورفض اثنان. اختاروا عنوانًا وافتحوه للتحقق من تعليلكم.",
    choices: [
      ["أيّد الزيارة 80٪ من جميع الأعضاء", "قسمة 8 على 10 تعطينا نسبة المؤيدين بين المشاركين في الاستطلاع. من بين الأعضاء الستة عشر أبدى ثمانية فقط تأييدهم حتى الآن."],
      ["أيّد الزيارة معظم من أجابوا", "صحيح. ثمانية من عشرة أكثر من النصف. أما الحصول على أغلبية بين جميع الأعضاء فيتطلب تسعة أصوات مؤيدة على الأقل."],
      ["عارض الزيارة ستة أعضاء", "لم يُجب ستة أعضاء، ولا نعرف رأيهم من صمتهم. صوّت اثنان فقط ضد الزيارة."],
    ],
    task: "ما أقل عدد ممكن من المؤيدين وما أكبر عدد إذا صوّت الأعضاء الستة الآخرون أيضًا؟",
    solution: "تحققوا من الحدين",
    answer: "إذا رفضوا جميعًا يبقى عدد المؤيدين 8، وإذا وافقوا جميعًا يصل العدد إلى 14. يكفي صوت مؤيد إضافي واحد لنحصل على 9 من 16، أي أغلبية الأعضاء.",
  },
  ru: {
    heading: "Опрос в кружках · Какой заголовок можно опубликовать?",
    prompt: "Каждый из 16 участников кружков мог один раз проголосовать за поход в музей или против него. Ответили десять человек. Восемь проголосовали за, двое против. Выберите заголовок и откройте его, чтобы проверить своё решение.",
    choices: [
      ["80% всех участников кружков поддержали поход", "При делении 8 на 10 получается доля сторонников среди ответивших. Из всех 16 участников пока лишь 8 высказались за поход."],
      ["Большинство ответивших поддержало поход", "Верно. Восемь из десяти — больше половины. Для большинства среди всех участников нужно хотя бы девять голосов за."],
      ["Шесть человек выступили против похода", "Шесть человек пока не ответили. По их молчанию нельзя судить об их мнении. Против проголосовали только двое."],
    ],
    task: "Сколько голосов за поход можно получить в лучшем и худшем случае, если ответят остальные шестеро?",
    solution: "Проверить границы",
    answer: "Если все шестеро против, останется 8 голосов за. Если все за, их будет 14. Ещё одного голоса за достаточно для большинства среди всех участников — 9 из 16.",
  },
};

export function ClubSurvey({ locale }: { locale: Locale }) {
  const t = survey[locale];
  return <section className={styles.survey} aria-label={t.heading}>
    <h3>{t.heading}</h3>
    <p>{t.prompt}</p>
    {t.choices.map(([claim, reason]) => <details key={claim}>
      <summary>{claim}</summary>
      <p>{reason}</p>
    </details>)}
    <p>{t.task}</p>
    <VoteLab locale={locale} />
    <details><summary>{t.solution}</summary><p>{t.answer}</p></details>
  </section>;
}
