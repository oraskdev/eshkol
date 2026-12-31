import type { Locale } from "@/lib/i18n/config";
import { waitRangesTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ו–ח. האוניברסיטה דיווחה על זמני טיפול טיפוסיים בטופס. בשתי השאלות הראשונות השוו את קצות הטווחים. בשתי האחרונות השתמשו בדוגמה הדמיונית בלבד.",
    rounds: ["לפני השינוי", "אחרי השינוי", "דוגמה דמיונית · ימים לארבע בקשות בכל קבוצה"],
    records: ["7 עד 10 ימים", "1 עד 3 ימים", "לפני השינוי 7, 8, 9, 10. אחריו 1, 2, 2, 3."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["מה ההפרש הקטן ביותר בימים בין ערך מהטווח הישן לערך מהטווח החדש?", "מה ההפרש הגדול ביותר בימים בין שני ערכים כאלה?", "בכמה ימים קטן סכום זמני הטיפול בארבע הבקשות בדוגמה?", "נניח שרק בקבוצה החדשה נוספו לכל בקשה יומיים של המתנה לפני הטיפול. בכמה ימים קטן כעת סכום זמני ההמתנה והטיפול לעומת הקבוצה הישנה?"],
    reasons: ["הקצוות הקרובים הם 7 ו־3. ההפרש הוא 4 ימים.", "הקצוות הרחוקים הם 10 ויום אחד. ההפרש הוא 9 ימים. מהטווחים לבדם אי אפשר לדעת מה החיסכון הממוצע.", "לפני השינוי הסכום הוא 34 ימים ואחריו 8 ימים. ההפרש הוא 26 ימים במצטבר.", "ארבע המתנות של יומיים מוסיפות 8 ימים לסכום החדש. ההפרש בין 34 ל־16 הוא 18 ימים. ההמתנה הנוספת הומצאה לתרגיל."],
  },
  en: {
    intro: "Grades 6–8. The university reported typical processing times for a form. Compare the endpoints for the first two questions. Use only the fictional example for the last two.",
    rounds: ["Before the change", "After the change", "Fictional example · days for four requests in each group"],
    records: ["7 to 10 days", "1 to 3 days", "Before 7, 8, 9, 10. After 1, 2, 2, 3."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["What is the smallest difference in days between a value in the old range and one in the new range?", "What is the largest difference in days between two such values?", "In the example, by how many days did the sum of the four processing times fall?", "Suppose only the new group waits two extra days per request before processing. How many fewer days of waiting and processing does the new group have in total than the old group?"],
    reasons: ["The nearest endpoints are 7 and 3 days, a gap of 4 days.", "The farthest endpoints are 10 and 1, a gap of 9 days. The ranges alone cannot tell us the average saving.", "The four times add up to 34 days before and 8 days after. The combined difference is 26 days.", "Four two-day waits add 8 days to the new total. Subtract 16 from 34 to get 18 days. The extra wait was invented for this exercise."],
  },
  ar: {
    intro: "للصفوف من السادس إلى الثامن. أعلنت الجامعة المدد المعتادة لمعالجة استمارة. قارنوا طرفي كل نطاق في السؤالين الأولين. استخدموا المثال الافتراضي فقط في السؤالين الأخيرين.",
    rounds: ["قبل التغيير", "بعد التغيير", "مثال افتراضي · عدد الأيام لأربعة طلبات في كل مجموعة"],
    records: ["من 7 إلى 10 أيام", "من 1 إلى 3 أيام", "قبل التغيير 7، 8، 9، 10. بعده 1، 2، 2، 3."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["ما أصغر فرق بالأيام بين قيمة في النطاق القديم وقيمة في النطاق الجديد؟", "ما أكبر فرق بالأيام بين قيمتين من هذين النطاقين، واحدة من كل نطاق؟", "في المثال، بكم يومًا انخفض مجموع مدد معالجة الطلبات الأربعة؟", "لنفترض أن كل طلب في المجموعة الجديدة فقط احتاج إلى يومين إضافيين من الانتظار قبل المعالجة. بكم يومًا يقل مجموع أيام الانتظار والمعالجة في المجموعة الجديدة عنه في القديمة؟"],
    reasons: ["أقرب طرفين هما 7 و3، والفرق 4 أيام.", "أبعد طرفين هما 10 و1، والفرق 9 أيام. لا يكفي النطاقان وحدهما لمعرفة متوسط الوقت الذي تم توفيره.", "مجموع المدد قبل التغيير 34 يومًا وبعده 8 أيام. الفرق بين المجموعين 26 يومًا.", "نضيف يومين لكل طلب من الطلبات الأربعة، أي 8 أيام. نطرح 16 من 34 فنحصل على 18 يومًا. الانتظار الإضافي افتراض في التمرين."],
  },
  ru: {
    intro: "6–8 классы. Университет сообщил, сколько времени обычно занимает обработка формы. В первых двух задачах сравните границы диапазонов. В последних двух используйте только вымышленный пример.",
    rounds: ["До изменения", "После изменения", "Вымышленный пример · дни для четырёх заявок в каждой группе"],
    records: ["От 7 до 10 дней", "От 1 до 3 дней", "До изменения 7, 8, 9, 10. После него 1, 2, 2, 3."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Какова наименьшая разница в днях между значением из старого диапазона и значением из нового?", "Какова наибольшая разница в днях между такими значениями?", "На сколько дней в примере уменьшилась сумма сроков обработки четырёх заявок?", "Допустим, только в новой группе каждая заявка ждала ещё два дня до начала обработки. На сколько дней сумма сроков ожидания и обработки в новой группе меньше, чем в старой?"],
    reasons: ["Ближайшие границы — 7 и 3 дня. Разница составляет 4 дня.", "Самые далёкие границы — 10 и 1 день. Разница равна 9 дням. По одним границам нельзя найти среднюю экономию времени.", "До изменения сумма равна 34 дням, после — 8 дням. Разница составляет 26 дней.", "Четыре ожидания по два дня добавляют 8 дней. Вычитаем 16 из 34 и получаем 18 дней. Дополнительное ожидание придумано для задачи."],
  },
};

export function WaitRanges({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="wait-ranges" title={waitRangesTitle[locale]} text={copy[locale]}
    choices={[["3","4","6","7"],["7","8","9","10"],["26","8","34","42"],["16","24","26","18"]]}
    solutions={[1,2,0,3]} />;
}
