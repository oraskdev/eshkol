"use client";

import type { Locale } from "@/lib/i18n/config";
import { mapLayersTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const surveys = [
  { year: 2005, plots: [1, 2, 5, 7] },
  { year: 2015, plots: [2, 3, 5, 7, 9] },
  { year: 2025, plots: [3, 5, 6, 7, 9] },
];

const copy = {
  he: {
    intro: "כיתות ד–ו. לפניכם שלוש מפות של אותו פארק דמיוני. הצפון למעלה ומספרי החלקות קבועים. עיגול מסמן חלקה שבה נמצאו עצים בסקר של אותה שנה. האם אפשר לדעת אם מדובר באותם עצים?",
    marked: "חלקות עם עצים",
    questions: ["בכמה חלקות היו עצים בסקר הראשון?", "מה מספר החלקה שהופיעה לראשונה ברשימת החלקות עם עצים בסקר האחרון?", "בכמה חלקות נמצאו עצים בכל שלושת הסקרים?", "בכמה חלקות הסימון שונה בין המפה הראשונה לאחרונה? ספרו גם עיגולים שנוספו וגם כאלה שנעלמו."],
    reasons: ["במפה הראשונה יש ארבעה עיגולים. כל עיגול מייצג חלקה אחת.", "חלקה 6 מוקפת בעיגול רק במפה של 2025.", "חלקות 5 ו־7 מסומנות בכל המפות. הסקרים אינם מזהים עצים בודדים.", "העיגולים בחלקות 1 ו־2 נעלמו. בחלקות 3, 6 ו־9 נוספו עיגולים. יחד השתנו חמש חלקות."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Grades 4–6. These maps show the same imaginary park. North is up and plot numbers stay fixed. A circle means the survey found trees in that plot that year. Can we tell whether they were the same trees?",
    marked: "Plots with trees",
    questions: ["How many plots had trees in the first survey?", "Which plot number was first circled in the final survey?", "How many plots had trees in all three surveys?", "How many plots have different markings on the first and last maps? Count both added and removed circles."],
    reasons: ["There are four circles on the first map. Each represents one plot.", "Plot 6 has a circle only on the 2025 map.", "Plots 5 and 7 are circled every time. The surveys do not identify individual trees.", "Plots 1 and 2 lost their circles. Plots 3, 6 and 9 gained circles. That makes five changes."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
  },
  ar: {
    intro: "للصفوف من الرابع إلى السادس. هذه خرائط لحديقة خيالية واحدة. الشمال في الأعلى وأرقام القطع ثابتة. تعني الدائرة أن فريق المسح وجد أشجارًا في تلك القطعة في ذلك العام. هل نعرف إن كانت الأشجار نفسها؟",
    marked: "قطع فيها أشجار",
    questions: ["كم قطعة فيها أشجار في المسح الأول؟", "ما رقم القطعة التي ظهرت حول رقمها دائرة لأول مرة في المسح الأخير؟", "في كم قطعة وُجدت أشجار في المسوح الثلاثة كلها؟", "كم قطعة اختلفت علامتها بين الخريطة الأولى والأخيرة؟ احسبوا الدوائر التي ظهرت والتي اختفت."],
    reasons: ["في الخريطة الأولى أربع دوائر. تمثل كل دائرة قطعة واحدة.", "ظهر رقم القطعة 6 داخل دائرة في خريطة 2025 فقط.", "ظهرت دائرتان حول الرقمين 5 و7 في كل خريطة. لم يتتبع الفريق كل شجرة على حدة.", "اختفت دائرتا القطعتين 1 و2 وظهرت دوائر في القطع 3 و6 و9. تغيّرت العلامة في خمس قطع."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
  },
  ru: {
    intro: "4–6 классы. На картах один и тот же вымышленный парк. Север вверху, номера участков постоянны. Кружок означает, что в тот год на участке нашли деревья. Можно ли узнать, те ли это деревья?",
    marked: "Участки с деревьями",
    questions: ["На скольких участках нашли деревья при первом осмотре?", "Какой номер впервые обвели только на последней карте?", "На скольких участках деревья отмечены на всех трёх картах?", "На скольких участках отметки на первой и последней картах различаются? Учтите и новые, и исчезнувшие кружки."],
    reasons: ["На первой карте четыре кружка. Каждый обозначает один участок.", "Участок 6 обведён только на карте 2025 года.", "Участки 5 и 7 обведены каждый раз. Отдельные деревья при осмотрах не отслеживали.", "Кружки исчезли на участках 1 и 2 и появились на участках 3, 6 и 9. Всего пять изменений."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
  },
};

function Park({ plots }: { plots: number[] }) {
  return <svg viewBox="0 0 102 102" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="100" height="100" fill="white" stroke="#385671" strokeWidth="2" rx="5" />
    <path d="M34.5 1v100M67.5 1v100M1 34.5h100M1 67.5h100" stroke="#758499" />
    {Array.from({ length: 9 }, (_, i) =>
      <g key={i} transform={`translate(${18 + i%3*33} ${18 + Math.floor(i/3)*33})`}>
        {plots.includes(i+1) && <circle r="14" fill="#dcf5d5" stroke="#14603e" strokeWidth="2.5" />}
        <text x="0" y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill="#162f49">{i+1}</text>
      </g>)}
  </svg>;
}

export function MapLayers({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const text = {
    ...t,
    rounds: surveys.map(s => String(s.year)),
    records: surveys.map(s => t.marked + " · " + s.plots.join(" · ")),
  };
  return <NumericActivity anchor="map-layers" title={mapLayersTitle[locale]} text={text}
    pictures={surveys.map(s => <Park key={s.year} plots={s.plots} />)}
    choices={[["1","3","4","7"],["3","5","6","9"],["1","2","3","5"],["1","2","3","5"]]}
    solutions={[2,2,1,3]} />;
}
