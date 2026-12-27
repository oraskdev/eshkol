import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const labels = {
  he: {
    title: "עשרים דקות בשני תאריכים",
    prompt: "אלה זמני תרגול דמיוניים בדצמבר. חשבו כמה דקות עוברות בכל זוג ובדקו באילו זוגות התאריך משתנה. פתחו כל זוג להצגת הדרך.",
    minutes: "דקות", same: "שתי השעות באותו תאריך. מחסרים את הדקות.",
    cross: "מחברים את הדקות שנותרו עד חצות לדקות שחלפו מאז חצות.",
    end: "איזה זוג מסתיים בחצות בדיוק? בזוג האחרון אין דקות נוספות אחרי חצות, אבל התאריך כבר התחלף.",
  },
  en: {
    title: "Twenty minutes across two dates",
    prompt: "These December times are fictional. Find the elapsed minutes in each pair and decide which pairs change date. Open each pair to check your method.",
    minutes: "minutes", same: "Both times fall on the same date. Subtract the minutes.",
    cross: "Add the minutes left before midnight to the minutes since midnight.",
    end: "Which pair ends exactly at midnight? In the last pair no extra minutes have elapsed after midnight, yet the date has changed.",
  },
  ar: {
    title: "عشرون دقيقة بين تاريخين",
    prompt: "هذه أوقات افتراضية في ديسمبر. احسبوا المدة بالدقائق لكل زوج وحدّدوا متى يتغيّر التاريخ. افتحوا كل زوج لمراجعة الطريقة.",
    minutes: "دقيقة", same: "الوقتان في اليوم نفسه. اطرحوا الدقائق.",
    cross: "اجمعوا الدقائق المتبقية حتى منتصف الليل والدقائق التي مضت بعده.",
    end: "أيّ زوج ينتهي عند منتصف الليل تمامًا؟ في الزوج الأخير لم تمرّ أي دقيقة إضافية بعد منتصف الليل لكن التاريخ تغيّر.",
  },
  ru: {
    title: "Двадцать минут на стыке двух дат",
    prompt: "Перед вами вымышленные примеры за декабрь. Вычислите длительность каждого промежутка в минутах и определите, где меняется дата. Раскройте каждую пару для проверки.",
    minutes: "минут", same: "Оба момента приходятся на одну дату. Вычтите минуты.",
    cross: "К минутам, оставшимся до полуночи, прибавьте минуты, прошедшие после неё.",
    end: "Какой промежуток заканчивается ровно в полночь? В последней паре после полуночи ещё не прошло ни минуты, но дата уже изменилась.",
  },
};

export function MidnightLab({ locale }: { locale: Locale }) {
  const t = labels[locale];
  return (
    <section className={styles.lab} id="midnight-lab">
      <h2>{t.title}</h2>
      <p>{t.prompt}</p>
      {[
        ["13/12 23:15", "13/12 23:35", "35 − 15 = 20", t.same],
        ["13/12 23:52", "14/12 00:12", "(60 − 52) + 12 = 20", t.cross],
        ["13/12 23:40", "14/12 00:00", "(60 − 40) + 0 = 20", t.cross],
      ].map(([start, finish, sum, why]) => (
        <details key={start}>
          <summary><bdi dir="ltr">{start} → {finish}</bdi></summary>
          <p>{why}</p>
          <p><bdi dir="ltr">{sum}</bdi> {t.minutes}</p>
        </details>
      ))}
      <p>{t.end}</p>
    </section>
  );
}
