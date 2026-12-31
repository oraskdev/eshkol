import type { Locale } from "@/lib/i18n/config";
import { recipeScaleTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ה–ו. בכיתה המצאנו מתכון לסלט פירות לארבע מנות שוות. בכל שאלה מתחילים מחדש ושומרים על אותה כמות מכל פרי בכל מנה.",
    rounds: ["תפוחים", "אגסים", "ענבים"],
    records: ["240 גרם", "160 גרם", "80 גרם"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["כמה גרם תפוחים יש במנה אחת?", "כמה גרם אגסים דרושים לשש מנות?", "לכמה מנות בדיוק יספיקו 180 גרם ענבים אם יש די תפוחים ואגסים?", "יש 330 גרם תפוחים, 240 גרם אגסים ו־125 גרם ענבים. כמה מנות שלמות לכל היותר אפשר להכין?"],
    reasons: ["מחלקים 240 גרם תפוחים לארבעה חלקים שווים. בכל חלק 60 גרם.", "בכל מנה 40 גרם אגסים. שש פעמים 40 הן 240 גרם.", "במנה יש 20 גרם ענבים. מחלקים 180 ב־20 ומקבלים תשע מנות.", "לחמש מנות דרושים 300 גרם תפוחים, 200 גרם אגסים ו־100 גרם ענבים. לשש מנות דרושים 360 גרם תפוחים. חסרים 30 גרם, גם אם שאר הפירות מספיקים."],
  },
  en: {
    intro: "Grades 5–6. Our class invented this fruit salad recipe for four equal servings. Start fresh for each question. Keep the amount of each fruit per serving the same.",
    rounds: ["Apples", "Pears", "Grapes"],
    records: ["240 g", "160 g", "80 g"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["How many grams of apple go in one serving?", "How many grams of pear do six servings need?", "With plenty of apples and pears, how many servings use exactly 180 g of grapes?", "You have 330 g of apples, 240 g of pears and 125 g of grapes. What is the greatest number of whole servings you can make?"],
    reasons: ["Divide 240 g of apples into four equal parts. Each part weighs 60 g.", "One serving needs 40 g of pear. Six lots of 40 g make 240 g.", "Each serving uses 20 g of grapes. Dividing 180 by 20 gives nine servings.", "Five servings use 300 g of apples, 200 g of pears and 100 g of grapes. Six need 360 g of apples. You are 30 g short even though you have enough pears and grapes."],
  },
  ar: {
    intro: "للصفين الخامس والسادس. ابتكر صفّنا وصفة سلطة فواكه لأربع حصص متساوية. ابدؤوا من جديد في كل سؤال وحافظوا على كمية كل نوع من الفاكهة في الحصة الواحدة.",
    rounds: ["تفاح", "إجاص", "عنب"],
    records: ["240 غرامًا", "160 غرامًا", "80 غرامًا"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["كم غرامًا من التفاح في الحصة الواحدة؟", "كم غرامًا من الإجاص نحتاج لستّ حصص؟", "كم حصة تستهلك 180 غرامًا من العنب بالضبط إذا كان لدينا ما يكفي من التفاح والإجاص؟", "لدينا 330 غرامًا من التفاح و240 غرامًا من الإجاص و125 غرامًا من العنب. ما أكبر عدد من الحصص الكاملة التي يمكن تحضيرها؟"],
    reasons: ["نقسم 240 غرامًا من التفاح إلى أربعة أجزاء متساوية. وزن كل جزء 60 غرامًا.", "نحتاج إلى 40 غرامًا من الإجاص لكل حصة. نضرب 40 في 6 فنحصل على 240 غرامًا.", "في الحصة 20 غرامًا من العنب. نقسم 180 على 20 فنحصل على تسع حصص.", "تكفي الكميات لخمس حصص تتطلب 300 غرام من التفاح و200 غرام من الإجاص و100 غرام من العنب. نحتاج إلى 360 غرامًا من التفاح لست حصص، أي ينقصنا 30 غرامًا رغم توفر ما يكفي من الإجاص والعنب."],
  },
  ru: {
    intro: "5–6 классы. Наш класс придумал рецепт фруктового салата на четыре равные порции. Решайте каждую задачу отдельно. Количество каждого вида фруктов в одной порции остаётся прежним.",
    rounds: ["Яблоки", "Груши", "Виноград"],
    records: ["240 г", "160 г", "80 г"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько граммов яблок нужно на одну порцию?", "Сколько граммов груш нужно на шесть порций?", "На сколько порций уйдёт ровно 180 г винограда, если яблок и груш достаточно?", "Есть 330 г яблок, 240 г груш и 125 г винограда. Сколько целых порций можно приготовить, если сделать как можно больше?"],
    reasons: ["Делим 240 г яблок на четыре равные части по 60 г.", "На порцию нужно 40 г груш. Умножаем 40 на 6 и получаем 240 г.", "На порцию идёт 20 г винограда. Делим 180 на 20 и получаем девять порций.", "На пять порций хватит 300 г яблок, 200 г груш и 100 г винограда. На шесть порций нужно 360 г яблок. Не хватает 30 г, хотя груш и винограда достаточно."],
  },
};

export function RecipeScale({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="recipe-scale" title={recipeScaleTitle[locale]} text={copy[locale]}
    choices={[["40","60","80","240"],["160","200","240","320"],["9","6","8","12"],["4","6","7","5"]]}
    solutions={[1,2,0,3]} />;
}
