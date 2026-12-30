"use client";

import { NumericActivity } from "./NumericActivity";
import type { Locale } from "@/lib/i18n/config";
import { grantYearsTitle } from "@/lib/editorial/news-activities";

const copy = {
  he: {
    intro: "הכתבה מתארת מענקים לשלוש ולארבע שנים. בתרגיל דמיוני לכיתות ו׳–ח׳ שתי גינות בית ספר מתחילות יחד. הסכומים באלפי שקלים.",
    rounds: ["גינת תבלינים", "גינת ירקות", "שינוי בתוכנית"],
    records: ["36 לשלוש שנים בחלוקה שווה.", "40 לארבע שנים בחלוקה שווה.", "רק בשאלה האחרונה גינת הירקות מוציאה 16 בשנה הראשונה ומחלקת את היתרה שווה בשווה בין שלוש השנים הבאות."],
    questions: ["כמה מקבלת גינת התבלינים בכל שנה?", "בכמה גדול התקציב השנתי של גינת התבלינים מזה של גינת הירקות בתוכנית המקורית?", "כמה נשאר לשתי הגינות יחד אחרי שנתיים של הוצאות לפי התוכנית המקורית?", "לפי התוכנית החדשה, כמה תוציא גינת הירקות בשנה השנייה?"],
    reasons: ["חלוקה של 36 לשלוש שנים נותנת 12 בכל שנה.", "לירקות יש 10 בכל שנה כי מחלקים 40 בארבע. לתבלינים יש 2 יותר בכל שנה משותפת, אף שהמענק הכולל קטן יותר.", "לתבלינים נותרה שנה אחת עם 12 ולירקות נותרו שנתיים עם 10 בכל אחת. יחד נשארו 32.", "אחרי הוצאה של 16 נותרו 24. מחלקים בשלוש השנים שנותרו ומקבלים 8."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "The report describes grants for three or four years. In this fictional exercise for grades 6–8, two school gardens start together. All amounts are in thousands of shekels.",
    rounds: ["Herb garden", "Vegetable garden", "Change of plan"],
    records: ["36 divided equally over three years.", "40 divided equally over four years.", "For the last question only, the vegetable garden spends 16 in year one and splits the balance equally over the next three years."],
    questions: ["How much does the herb garden get each year?", "Under the original plan, how much more per year does the herb garden get than the vegetable garden?", "How much remains across both gardens after two years of spending as originally planned?", "Under the new plan, how much will the vegetable garden spend in year two?"],
    reasons: ["Divide 36 by three years to get 12 per year.", "The vegetable garden gets 40 divided by four, or 10. The smaller herb grant provides 2 more in each year the projects overlap.", "The herb garden has one year of 12 left. The vegetable garden has two years of 10 left. Together that makes 32.", "Spending 16 leaves 24. Divide by the three remaining years to get 8."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "No answer yet",
  },
  ar: {
    intro: "يتناول الخبر منحًا لثلاث أو أربع سنوات. في هذا التمرين الافتراضي للصفوف من السادس إلى الثامن يبدأ مشروعان لحديقتين مدرسيتين معًا. جميع المبالغ بآلاف الشواكل.",
    rounds: ["حديقة الأعشاب", "حديقة الخضراوات", "تغيير الخطة"],
    records: ["36 بالتساوي على ثلاث سنوات.", "40 بالتساوي على أربع سنوات.", "في السؤال الأخير فقط تنفق حديقة الخضراوات 16 في السنة الأولى وتوزّع الباقي بالتساوي على السنوات الثلاث التالية."],
    questions: ["كم تحصل حديقة الأعشاب كل سنة؟", "بكم تزيد ميزانية حديقة الأعشاب السنوية على ميزانية حديقة الخضراوات السنوية في الخطة الأصلية؟", "كم يتبقى للحديقتين معًا بعد سنتين من الإنفاق وفق الخطة الأصلية؟", "كم ستنفق حديقة الخضراوات في السنة الثانية وفق الخطة الجديدة؟"],
    reasons: ["نقسم 36 على ثلاث سنوات فيكون نصيب كل سنة 12.", "تحصل حديقة الخضراوات على 10 كل سنة بقسمة 40 على أربعة. رغم أن إجمالي منحة الأعشاب أقل، يزيد نصيبها السنوي بمقدار 2 خلال السنوات المشتركة.", "تبقى للأعشاب سنة واحدة بمبلغ 12 وللخضراوات سنتان بمبلغ 10 لكل منهما. المجموع 32.", "بعد إنفاق 16 يتبقى 24. نقسمه على السنوات الثلاث المتبقية فنحصل على 8."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع الإجابة", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "В статье речь идёт о грантах на три и четыре года. В этой вымышленной задаче для 6–8 классов два школьных огорода начинают работу одновременно. Все суммы указаны в тысячах шекелей.",
    rounds: ["Пряные травы", "Овощи", "Изменение плана"],
    records: ["36 поровну на три года.", "40 поровну на четыре года.", "Только в последнем вопросе на овощи тратят 16 в первый год и делят остаток поровну на три следующих года."],
    questions: ["Сколько выделяют на травы каждый год?", "На сколько больше в год выделяют на травы, чем на овощи, по исходному плану?", "Сколько всего останется у двух огородов после двух лет расходов по исходному плану?", "Сколько потратят на овощи во второй год по новому плану?"],
    reasons: ["Делим 36 на три года и получаем 12 в год.", "На овощи выделяют 40 на четыре года, то есть по 10. Хотя весь грант на травы меньше, каждый общий год на них выделяют на 2 больше.", "Для трав остался один год с бюджетом 12, для овощей ещё два года по 10. Всего осталось 32.", "После расхода 16 остаётся 24. Делим на три оставшихся года и получаем 8."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Начать заново", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

const choices = [
  ["9", "12", "18", "36"],
  ["4", "10", "6", "2"],
  ["32", "38", "44", "54"],
  ["6", "10", "8", "16"],
];
const key = [1, 3, 0, 2];

export function GrantYears({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="grant-years" title={grantYearsTitle[locale]} text={copy[locale]} choices={choices} solutions={key} />;
}
