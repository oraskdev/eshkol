import type { Locale } from "@/lib/i18n/config";
import { batchEnergyTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ח–י. יעילות אנרגטית היא מטרה במחקר. לפניכם דוגמה דמיונית, בלי נתונים מהמעבדה. שתי מערכות מעבדות תמונות זהות באותה איכות. בכל סדרה מפעילים את המערכת פעם אחת. מדדו אנרגיה בג׳ול.",
    rounds: ["מערכת א", "מערכת ב", "סדרת בדיקה"],
    records: ["12 ג׳ול להפעלה ועוד 5 ג׳ול לכל תמונה", "42 ג׳ול להפעלה ועוד 2 ג׳ול לכל תמונה", "6 תמונות"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["כמה ג׳ול צורכת מערכת א בסדרת הבדיקה, כולל ההפעלה?", "כמה ג׳ול צורכת מערכת ב באותה סדרה?", "עבור כמה תמונות בסדרה תצרוך כל מערכת אותה כמות אנרגיה?", "בסדרה של 18 תמונות, כמה ג׳ול חוסכת מערכת ב לעומת מערכת א?"],
    reasons: ["עיבוד שש תמונות צורך 30 ג׳ול. מוסיפים 12 ג׳ול להפעלה אחת.", "מוסיפים 12 ג׳ול לעיבוד התמונות לעלות ההפעלה של 42 ג׳ול.", "להפעלת ב נדרשים 30 ג׳ול נוספים, אבל בכל תמונה חוסכים 3 ג׳ול. אחרי 10 תמונות שתי המערכות צורכות 62 ג׳ול כל אחת.", "מערכת א צורכת 102 ג׳ול ומערכת ב צורכת 78. החיסכון מתקבל רק אחרי שעוברים את נקודת השוויון."],
  },
  en: {
    intro: "Grades 8–10. Energy efficiency is a research goal. These fictional readings are for a classroom model. Two systems process identical images at the same quality. Each starts once per batch. Count energy in joules.",
    rounds: ["System A", "System B", "Test batch"],
    records: ["12 joules to start plus 5 joules per image", "42 joules to start plus 2 joules per image", "6 images"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["How many joules does A use for the test batch, including startup?", "How many joules does B use for the same batch?", "At what number of images per batch do both systems use the same energy?", "For a batch of 18 images, how many joules does B save compared with A?"],
    reasons: ["Six images take 30 joules. Add 12 joules for one start.", "Add 12 joules for processing to the 42 joules needed to start.", "B needs 30 extra joules to start but saves 3 per image. After 10 images each system has used 62 joules.", "A uses 102 joules and B uses 78. B saves energy only beyond the break-even point."],
  },
  ar: {
    intro: "للصفوف من الثامن إلى العاشر. كفاءة الطاقة هدف بحثي. هذه الأرقام افتراضية للتدريب وليست نتائج من المختبر. يعالج النظامان الصور نفسها بالجودة نفسها. يبدأ تشغيل كل نظام مرة واحدة لكل دفعة. نقيس الطاقة بالجول.",
    rounds: ["النظام أ", "النظام ب", "دفعة الاختبار"],
    records: ["12 جول لبدء التشغيل و5 جول لكل صورة", "42 جول لبدء التشغيل و2 جول لكل صورة", "6 صور"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["كم جولًا يستهلك النظام أ لدفعة الاختبار مع احتساب بدء التشغيل؟", "كم جولًا يستهلك النظام ب للدفعة نفسها؟", "عند أي عدد من الصور في الدفعة يتساوى استهلاك النظامين للطاقة؟", "في دفعة من 18 صورة، كم جولًا يوفّر النظام ب مقارنة بالنظام أ؟"],
    reasons: ["تستهلك معالجة الصور الست 30 جولًا. نضيف 12 جولًا لبدء التشغيل مرة واحدة.", "نضيف 12 جولًا لمعالجة الصور إلى 42 جولًا لبدء التشغيل.", "يحتاج النظام ب إلى 30 جولًا إضافية لبدء التشغيل، لكنه يوفّر 3 جول لكل صورة. بعد 10 صور يستهلك كل نظام 62 جولًا.", "يستهلك النظام أ 102 جول والنظام ب 78 جولًا. يبدأ التوفير بعد تجاوز نقطة التعادل."],
  },
  ru: {
    intro: "8–10 классы. Повышение энергоэффективности — цель исследования. Числа в задаче вымышлены. Две системы обрабатывают одни и те же изображения с одинаковым качеством. Для каждой партии систему запускают один раз. Энергию измеряем в джоулях.",
    rounds: ["Система А", "Система Б", "Пробная партия"],
    records: ["12 Дж на запуск и 5 Дж на изображение", "42 Дж на запуск и 2 Дж на изображение", "6 изображений"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько джоулей потратит система А на пробную партию с учётом запуска?", "Сколько джоулей потратит система Б на ту же партию?", "При каком количестве изображений в партии обе системы потратят одинаковое количество энергии?", "Сколько джоулей сэкономит система Б по сравнению с системой А на партии из 18 изображений?"],
    reasons: ["На обработку шести изображений уйдёт 30 Дж. Прибавим 12 Дж на один запуск.", "К 42 Дж на запуск прибавим 12 Дж на обработку изображений.", "Запуск системы Б требует на 30 Дж больше, но на каждом изображении она экономит 3 Дж. После 10 изображений расход обеих систем составит по 62 Дж.", "Система А потратит 102 Дж, а Б — 78 Дж. Экономия начинается только после точки равенства."],
  },
};

export function BatchEnergy({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="batch-energy" title={batchEnergyTitle[locale]} text={copy[locale]}
    choices={[["30","42","72","17"],["12","44","54","84"],["10","3","30","62"],["54","30","78","24"]]}
    solutions={[1,2,0,3]} />;
}
