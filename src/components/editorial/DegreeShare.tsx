"use client";

import { NumericActivity } from "./NumericActivity";
import type { Locale } from "@/lib/i18n/config";
import { degreeShareTitle } from "@/lib/editorial/news-activities";

const copy = {
  he: {
    intro: "כיתות ז׳–ט׳. שתי מועצות פרסמו את הכותרת ״אצלנו יש יותר בעלי תואר״. בדקו מי צודקת כשסופרים אנשים ומי צודקת כשמשווים אחוזים. נתוני הסקר דמיוניים.",
    rounds: ["מועצה א", "מועצה ב", "כלל החישוב"],
    records: ["מתוך 120 מבוגרים שהשיבו לסקר, 48 בעלי תואר.", "מתוך 180 מבוגרים שהשיבו לסקר, 54 בעלי תואר.", "בכל מועצה חלקו את מספר בעלי התואר במספר המשיבים באותה מועצה והכפילו במאה."],
    questions: ["בכמה גדול מספר בעלי התואר במועצה ב לעומת מועצה א בקרב המשיבים?", "מה אחוז בעלי התואר בקרב המשיבים במועצה א?", "מה אחוז בעלי התואר בקרב המשיבים במועצה ב?", "בכמה נקודות אחוז השיעור במועצה א גבוה מהשיעור במועצה ב?"],
    reasons: ["במועצה ב ספרו 54 בעלי תואר ובמועצה א ספרו 48. ההפרש הוא 6 אנשים.", "מצמצמים את השבר 48 מתוך 120 לשתי חמישיות, כלומר 40 אחוזים.", "54 מתוך 180 הם שלוש עשיריות, כלומר 30 אחוזים.", "מחסרים 30 מ־40 ומקבלים 10 נקודות אחוז. במועצה ב יש יותר בעלי תואר בין המשיבים, אך גם קבוצת המשיבים גדולה יותר. במועצה א שיעור בעלי התואר גבוה יותר. אי אפשר להסיק מכך מה שכרו של אדם מסוים."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Grades 7–9. Two councils each claim “We have more degree holders.” Check which one can claim the larger count and which can claim the larger share. These survey figures are fictional.",
    rounds: ["Council A", "Council B", "Calculation rule"],
    records: ["Of 120 adults who responded, 48 have a degree.", "Of 180 adults who responded, 54 have a degree.", "For each council, divide the number with degrees by the number of respondents there and multiply by one hundred."],
    questions: ["How many more respondents have degrees in B than in A?", "What percentage of respondents in A have degrees?", "What percentage of respondents in B have degrees?", "By how many percentage points does the share in A exceed the share in B?"],
    reasons: ["B counts 54 degree holders and A counts 48. The difference is 6 people.", "48 out of 120 simplifies to two fifths, or 40 percent.", "54 out of 180 is three tenths, or 30 percent.", "Subtract 30 from 40 to get 10 percentage points. B counts more degree holders among respondents but also has a larger pool of respondents. A has the larger share. Neither comparison tells us an individual’s salary."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "No answer yet",
  },
  ar: {
    intro: "للصفوف من السابع إلى التاسع. يقول كل مجلس محلي إن لديه عددًا أكبر من حملة الشهادات الجامعية. تحقّقوا أيهما يتفوّق في العدد وأيهما يتفوّق في النسبة. بيانات الاستطلاع افتراضية.",
    rounds: ["المجلس أ", "المجلس ب", "طريقة الحساب"],
    records: ["من بين 120 بالغًا أجابوا عن الاستطلاع، يحمل 48 شهادة جامعية.", "من بين 180 بالغًا أجابوا عن الاستطلاع، يحمل 54 شهادة جامعية.", "في كل مجلس اقسموا عدد حملة الشهادات على عدد المشاركين فيه ثم اضربوا الناتج في مئة."],
    questions: ["بكم يزيد عدد حملة الشهادات بين المشاركين في ب على عددهم في أ؟", "ما النسبة المئوية لحملة الشهادات بين المشاركين في أ؟", "ما النسبة المئوية لحملة الشهادات بين المشاركين في ب؟", "بكم نقطة مئوية تتجاوز النسبة في أ النسبة في ب؟"],
    reasons: ["في ب هناك 54 من حملة الشهادات وفي أ هناك 48. الفرق هو 6 أشخاص.", "الكسر 48 من 120 يساوي خُمسين، أي 40 في المئة.", "الكسر 54 من 180 يساوي ثلاثة أعشار، أي 30 في المئة.", "نطرح 30 من 40 فنحصل على 10 نقاط مئوية. عدد حملة الشهادات في ب أكبر بين المشاركين، لكن عدد المشاركين هناك أكبر أيضًا. أمّا النسبة فهي أعلى في أ. لا تخبرنا هذه المقارنة براتب أي فرد."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع الإجابة", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "Для 7–9 классов. Два района заявили, что у них больше людей с высшим образованием. Проверьте, кто лидирует по числу таких участников опроса, а кто по их доле. Данные вымышлены.",
    rounds: ["Район А", "Район Б", "Как считать"],
    records: ["Из 120 опрошенных взрослых у 48 есть диплом вуза.", "Из 180 опрошенных взрослых у 54 есть диплом вуза.", "В каждом районе разделите число людей с дипломом на число опрошенных в этом районе и умножьте на сто."],
    questions: ["На сколько больше опрошенных с дипломом в районе Б, чем в районе А?", "У скольких процентов опрошенных в районе А есть диплом?", "У скольких процентов опрошенных в районе Б есть диплом?", "На сколько процентных пунктов доля в районе А выше доли в районе Б?"],
    reasons: ["В районе Б диплом есть у 54 участников, а в районе А у 48. Разница составляет 6 человек.", "48 из 120 — это две пятых, или 40 процентов.", "54 из 180 — это три десятых, или 30 процентов.", "Вычитаем 30 из 40 и получаем 10 процентных пунктов. В районе Б больше участников с дипломом, но и всего опрошенных больше. Доля выше в районе А. По этим данным нельзя определить зарплату конкретного человека."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Начать заново", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

const choices = [
  ["60", "6", "10", "54"],
  ["48", "30", "72", "40"],
  ["30", "54", "40", "70"],
  ["6", "25", "10", "30"],
];
const key = [1, 3, 0, 2];

export function DegreeShare({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="degree-share" title={degreeShareTitle[locale]} text={copy[locale]} choices={choices} solutions={key} />;
}
