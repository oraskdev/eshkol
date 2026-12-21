"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    heading: "האם התקציר משנה את כללי ההשאלה?",
    intro: "כתבו תקציר לשלט בספרייה דמיונית. יש בה רק ספרי סיפורים וספרי עיון. לפני שתולים את השלט, בדקו אם מי שקורא אותו יקבל אותה תשובה כמו מי שקורא את הכלל המקורי.",
    rule: "מותר לקחת הביתה עד שני ספרי סיפורים לשבעה ימים לכל היותר. ספרי עיון נשארים בספרייה.",
    task: "בחרו בקשה שבה כל הספרים מאותו סוג. מצאו לכל אחד משלושת התקצירים בקשה שמקבלת בו תשובה שונה מהתשובה לפי הכלל המקורי. נסו לשנות בכל פעם פרט אחד בלבד.",
    kind: "סוג הספרים", stories: "סיפורים", reference: "עיון", quantity: "מספר ספרים", days: "מספר ימים",
    original: "הכלל המקורי", allow: "אפשר להשאיל", deny: "אי אפשר להשאיל", match: "אותה תשובה", differs: "תשובה שונה",
    summaries: [
      "אפשר לשאול עד שני ספרים מכל סוג לשבעה ימים לכל היותר.",
      "אפשר לשאול רק ספר סיפורים אחד לשבעה ימים לכל היותר.",
      "אפשר לשאול עד שני ספרי סיפורים ל־14 ימים לכל היותר.",
    ],
    reveal: "בדקו שלוש בקשות ונוסח מתוקן",
    examples: [
      "ספר עיון אחד לשלושה ימים. התקציר הראשון מתיר לקחת אותו הביתה כי השמיט את החריג.",
      "שני ספרי סיפורים לשבעה ימים. רק התקציר השני דוחה את הבקשה. הוא הקטין את הכמות המותרת.",
      "ספר סיפורים אחד לעשרה ימים. רק התקציר השלישי מאשר את הבקשה כי האריך את התקופה.",
    ],
    fix: "נוסח קצר ששומר על הכלל הוא ״להשאלה הביתה רק ספרי סיפורים, עד שניים ועד שבוע״. נסו גם שלושה ספרי סיפורים לשלושה ימים. כל הנוסחים דוחים את הבקשה הזאת, ולכן בדיקה אחת אינה מספיקה.",
  },
  en: {
    heading: "Does the summary change who can borrow a book?",
    intro: "Write a sign for an imaginary library with only storybooks and reference books. Before putting it up, check whether a reader using the sign would reach the same decision as a reader using the original rule.",
    rule: "You can take home up to two storybooks for at most seven days. Reference books must stay in the library.",
    task: "Choose a request for books of one type. For each of the three summaries, find a request where its answer differs from the original rule. Try changing just one detail at a time.",
    kind: "Type of book", stories: "Storybooks", reference: "Reference books", quantity: "Number of books", days: "Number of days",
    original: "Original rule", allow: "Allowed", deny: "Not allowed", match: "Same decision", differs: "Different decision",
    summaries: [
      "Borrow up to two books of any type for at most seven days.",
      "Borrow just one storybook for at most seven days. No other books may leave.",
      "Borrow only storybooks, up to two for at most 14 days.",
    ],
    reveal: "Check three requests and a corrected sign",
    examples: [
      "One reference book for three days. The first summary allows it because it drops the exception.",
      "Two storybooks for seven days. Only the second summary refuses this request. It lowers the limit on books.",
      "One storybook for ten days. Only the third summary allows this request because it extends the loan period.",
    ],
    fix: "A shorter sign that keeps the rule is “Only storybooks may go home. Up to two for up to a week.” Try three storybooks for three days too. Every version says no, so checking one request alone can miss all three mistakes.",
  },
  ar: {
    heading: "هل يغيّر الملخّص قرار الإعارة؟",
    intro: "اكتبوا لافتة لمكتبة خيالية لا تضمّ إلا كتب القصص والمراجع. قبل تعليقها، تحقّقوا من أن من يقرأ اللافتة يتّخذ القرار نفسه الذي يتّخذه من يقرأ القاعدة الأصلية.",
    rule: "يمكن أخذ كتابين من كتب القصص على الأكثر إلى المنزل لمدة لا تتجاوز سبعة أيام. تبقى المراجع في المكتبة.",
    task: "اختاروا طلبًا لكتب من نوع واحد. لكلّ ملخّص من الملخّصات الثلاثة ابحثوا عن طلب يختلف فيه القرار عن قرار القاعدة الأصلية. جرّبوا تغيير تفصيل واحد في كل مرة.",
    kind: "نوع الكتب", stories: "كتب قصص", reference: "مراجع", quantity: "عدد الكتب", days: "عدد الأيام",
    original: "القاعدة الأصلية", allow: "مسموح", deny: "غير مسموح", match: "القرار نفسه", differs: "قرار مختلف",
    summaries: [
      "يجوز استعارة كتابين على الأكثر من أي نوع لمدة لا تتجاوز سبعة أيام.",
      "تقتصر الإعارة على كتاب قصص واحد لمدة لا تتجاوز سبعة أيام.",
      "تقتصر الإعارة على كتب القصص، بحد أقصى كتابان ولمدة لا تتجاوز 14 يومًا.",
    ],
    reveal: "راجعوا ثلاثة طلبات ولافتة مصحّحة",
    examples: [
      "مرجع واحد لثلاثة أيام. يسمح الملخّص الأول بإعارته لأنه حذف الاستثناء.",
      "كتابان من كتب القصص لسبعة أيام. يرفض الملخّص الثاني وحده هذا الطلب لأنه خفّض عدد الكتب المسموح به.",
      "كتاب قصص واحد لعشرة أيام. يسمح الملخّص الثالث وحده بهذا الطلب لأنه أطال مدة الإعارة.",
    ],
    fix: "يمكن أن نكتب «للإعارة المنزلية كتب القصص فقط، حتى كتابين ولمدة أقصاها أسبوع». جرّبوا أيضًا طلب ثلاثة كتب قصص لثلاثة أيام. ترفضه كل الصيغ، لذا قد لا يكشف اختبار طلب واحد أيّ خطأ.",
  },
  ru: {
    heading: "Меняет ли краткий пересказ правила выдачи книг?",
    intro: "Составьте объявление для вымышленной библиотеки, где есть только сборники рассказов и справочники. Проверьте, совпадут ли решения двух читателей, если один прочтёт объявление, а другой полные правила.",
    rule: "Домой можно взять не больше двух сборников рассказов на срок до семи дней включительно. Справочники остаются в библиотеке.",
    task: "Выберите книги одного вида. Для каждого из трёх пересказов найдите запрос, по которому решение отличается от исходного. Меняйте по одному условию за раз.",
    kind: "Вид книг", stories: "Рассказы", reference: "Справочники", quantity: "Количество книг", days: "Число дней",
    original: "Исходное правило", allow: "Можно", deny: "Нельзя", match: "Решение совпало", differs: "Решение изменилось",
    summaries: [
      "Можно взять до двух любых книг на срок не более семи дней.",
      "Домой выдаётся только один сборник рассказов на срок не более семи дней.",
      "Домой выдаются только сборники рассказов, не более двух на срок до 14 дней включительно.",
    ],
    reveal: "Проверить три запроса и исправленное объявление",
    examples: [
      "Один справочник на три дня. Первый пересказ разрешает его взять, потому что в нём пропущено исключение.",
      "Два сборника рассказов на семь дней. Только второй пересказ запрещает это, так как в нём уменьшено число книг.",
      "Один сборник рассказов на десять дней. Только третий пересказ разрешает это, потому что срок увеличен.",
    ],
    fix: "Краткая формулировка с тем же смыслом — «Домой можно взять только сборники рассказов. Не больше двух и максимум на неделю». Попробуйте взять три сборника на три дня. Все варианты дают отказ. Одна проверка может не выявить ни одной ошибки.",
  },
};

export function LibraryLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  const [kind, setKind] = useState("reference");
  const [quantity, setQuantity] = useState(1);
  const [days, setDays] = useState(3);
  useEffect(() => setReady(true), []);
  const stories = kind === "stories";
  const original = stories && quantity <= 2 && days <= 7;
  const answers = [
    quantity <= 2 && days <= 7,
    stories && quantity === 1 && days <= 7,
    stories && quantity <= 2 && days <= 14,
  ];
  return <section id="library-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p><strong>{t.original}</strong> · {t.rule}</p>
    <p>{t.task}</p>
    <div className={styles.controls}>
      <label>{t.kind}
        <select id={id+"-kind"} disabled={!ready} value={kind} onChange={e => setKind(e.target.value)}>
          <option value="reference">{t.reference}</option>
          <option value="stories">{t.stories}</option>
        </select>
      </label>
      <label>{t.quantity}
        <select id={id+"-quantity"} disabled={!ready} value={quantity} onChange={e => setQuantity(Number(e.target.value))}>
          {[1,2,3].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.days}
        <select id={id+"-days"} disabled={!ready} value={days} onChange={e => setDays(Number(e.target.value))}>
          {[3,7,10].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
    </div>
    <output className={styles.decisions} htmlFor={id+"-kind "+id+"-quantity "+id+"-days"} aria-live="polite" aria-atomic="true">
      <span>{t.original}<strong>{original ? t.allow : t.deny}</strong></span>
      {answers.map((answer,i) => <span key={i} data-differs={answer !== original}>
        {i+1}. {t.summaries[i]}
        <strong>{answer ? t.allow : t.deny} · {answer === original ? t.match : t.differs}</strong>
      </span>)}
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <ol>{t.examples.map(text => <li key={text}>{text}</li>)}</ol>
      <p>{t.fix}</p>
    </details>
  </section>;
}
