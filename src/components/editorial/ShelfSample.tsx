import { SamplingPlan } from "./SamplingPlan";
import { localePath, type Locale } from "@/lib/i18n/config";
import styles from "./CountingReaders.module.css";

export const censusStory = "library-of-congress-census-punch-cards";

const copy = {
  he: {
    title: "פעילות בכיתה · כמה ספרי שירה יש בספרייה?",
    question: "בספריית בית הספר 200 ספרים בשני מדפים. ערבבו בנפרד את כרטיסי הספרים של כל מדף והגרילו עשרה כרטיסים מכל אחד. נועה מצאה 8 ספרי שירה מתוך 20 והעריכה שיש 80 בספרייה. האם לכל ספר היה אותו סיכוי לעלות בגורל?",
    labels: ["מדף", "כל הספרים", "ספרי שירה מתוך עשרה"],
    task: "אמדו את מספר ספרי השירה בכל מדף בנפרד. חברו את האומדנים והסבירו מדוע קיבלתם מספר שונה משל נועה.",
    reveal: "בדיקת האומדן לפי גודל המדף",
    steps: ["במדף א יש חמש קבוצות של עשרה ספרים. לפי המדגם נאמוד שיש בו 30 ספרי שירה.", "במדף ב יש 15 קבוצות של עשרה. גם כאן האומדן הוא 30 ספרי שירה."],
    answer: "יחד נקבל אומדן של 60 ספרי שירה. נדגמו חמישית מהספרים במדף א ורק אחד מכל 15 במדף ב. בחישוב של נועה המדף הקטן קיבל משקל גדול מדי. רק ספירה מלאה תגלה את המספר המדויק.",
    link: "איך עזרו כרטיסים מנוקבים לספור תשובות במפקד האוכלוסין?",
  },
  en: {
    title: "Classroom activity · How many poetry books are in the library?",
    question: "A school library has 200 books on two shelves. Pupils shuffle each shelf’s book cards separately and draw ten from each. Noa finds 8 poetry books out of 20 and estimates there are 80 in the library. Did every book have the same chance of being picked?",
    labels: ["Shelf", "All books", "Poetry books per ten drawn"],
    task: "Estimate the number of poetry books on each shelf separately. Add the estimates. Why does your result differ from Noa’s?",
    reveal: "Check the estimate using the size of each shelf",
    steps: ["Shelf A holds five groups of ten books. The sample suggests about 30 poetry books.", "Shelf B holds 15 groups of ten. Its sample also suggests about 30 poetry books."],
    answer: "Together the estimates give 60 poetry books. Pupils sampled one in five books on shelf A but only one in 15 on shelf B. Noa gave the smaller shelf too much weight. Only a full count will tell us the exact number.",
    link: "How did punch cards help count census answers?",
  },
  ar: {
    title: "نشاط صفي · كم ديوان شعر في المكتبة؟",
    question: "في مكتبة المدرسة 200 كتاب على رفّين. خلط التلاميذ بطاقات كتب كل رفّ على حدة وسحبوا عشر بطاقات عشوائيًا من كل رفّ. وجدت نوعا 8 دواوين شعر من بين 20 كتابًا، فقدّرت أن في المكتبة 80 ديوانًا. هل تساوت فرص اختيار جميع الكتب؟",
    labels: ["الرفّ", "عدد الكتب", "دواوين الشعر في عيّنة من عشرة"],
    task: "قدّروا عدد دواوين الشعر على كل رفّ على حدة. اجمعوا التقديرين. لماذا اختلفت النتيجة عن تقدير نوعا؟",
    reveal: "تحقّقوا من التقدير باستخدام عدد كتب كل رفّ",
    steps: ["على الرفّ أ خمس مجموعات من عشرة كتب. بناءً على العيّنة نقدّر أن فيه نحو 30 ديوانًا.", "على الرفّ ب 15 مجموعة من عشرة كتب. وتشير العيّنة هنا أيضًا إلى نحو 30 ديوانًا."],
    answer: "نقدّر أن على الرفّين معًا 60 ديوانًا. اختار التلاميذ كتابًا من كل خمسة على الرفّ أ، وكتابًا واحدًا فقط من كل 15 على الرفّ ب. أعطت نوعا الرفّ الأصغر وزنًا أكبر ممّا يستحق. لمعرفة العدد الدقيق ينبغي عدّ الدواوين كلّها.",
    link: "كيف ساعدت البطاقات المثقوبة في عدّ إجابات التعداد السكاني؟",
  },
  ru: {
    title: "Задание для класса · Сколько в библиотеке сборников стихов?",
    question: "В школьной библиотеке на двух полках стоят 200 книг. Ученики отдельно перемешали карточки книг с каждой полки и наугад вытянули по десять. Среди 20 книг Ноа нашла 8 сборников стихов и предположила, что всего их 80. У всех ли книг были одинаковые шансы попасть в выборку?",
    labels: ["Полка", "Всего книг", "Сборники стихов среди десяти книг"],
    task: "Оцените число сборников на каждой полке отдельно и сложите результаты. Почему ваша оценка отличается от оценки Ноа?",
    reveal: "Проверить расчёт с учётом числа книг на каждой полке",
    steps: ["На полке А пять десятков книг. По выборке можно ожидать около 30 сборников стихов.", "На полке Б пятнадцать десятков книг. По нашей оценке, и здесь около 30 сборников."],
    answer: "Всего получается примерно 60 сборников. С полки А в выборку попала каждая пятая книга, а с полки Б лишь одна из 15. В расчёте Ноа меньшая полка получила слишком большой вес. Точное число можно узнать, пересчитав все сборники.",
    link: "Как перфокарты помогли подсчитать ответы при переписи?",
  },
};

export function ShelfSample({ locale, showStory }: { locale: Locale; showStory: boolean }) {
  const t = copy[locale];
  const names = { he:["א","ב"], ar:["أ","ب"], en:["A","B"], ru:["А","Б"] }[locale];
  return <details className={styles.activity}>
    <summary>{t.title}</summary>
    <p>{t.question}</p>
    <table className={styles.sample}>
      <caption>{t.title}</caption>
      <thead><tr>{t.labels.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">{names[0]}</th><td>50</td><td>6</td></tr>
        <tr><th scope="row">{names[1]}</th><td>150</td><td>2</td></tr>
      </tbody>
    </table>
    <p>{t.task}</p>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.steps[0]} <bdi dir="ltr">5 × 6 = 30</bdi></p>
      <p>{t.steps[1]} <bdi dir="ltr">15 × 2 = 30</bdi></p>
      <p>{t.answer}</p>
    </details>
    <SamplingPlan locale={locale} />
    {showStory && <a href={localePath(locale, "/news/" + censusStory)}>{t.link}</a>}
  </details>;
}
