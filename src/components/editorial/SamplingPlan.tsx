import type { Locale } from "@/lib/i18n/config";

const plans = {
  he: {
    title: "סיבוב שני · איך נותנים לכל ספר סיכוי שווה?",
    question: "מחזירים את כל הכרטיסים ומערבבים כל ערמה בנפרד. בוחרים באקראי 20 כרטיסים ללא החזרה. בחרו חלוקה בין מדף א למדף ב לפני שתפתחו את ההסברים. איזה חלק מכל מדף ייכלל במדגם?",
    options: ["10 מכל מדף", "5 ממדף א ו־15 ממדף ב", "15 ממדף א ו־5 ממדף ב"],
    feedback: [
      "מספר הכרטיסים שווה, אבל לספר במדף א יש סיכוי גדול פי שלושה להיבחר.",
      "לכל ספר יש סיכוי של עשירית להיבחר. במדף ב יש פי שלושה ספרים ולכן נגריל ממנו פי שלושה כרטיסים.",
      "כך דווקא המדף הקטן מקבל את רוב המקומות. הסיכוי של ספר במדף א להיבחר גדול פי תשעה.",
    ],
    challenge: "בחלוקה שנותנת סיכוי שווה נמצאו 3 ספרי שירה במדגם ממדף א ו־4 במדגם ממדף ב. מה האומדן החדש? האם מספר ספרי השירה בספרייה השתנה בהכרח?",
    reveal: "בדקו את האומדן החדש",
    answer: "כל ספר שנדגם מייצג עשרה ספרים. האומדן הוא 70 ספרי שירה. בסיבוב הקודם קיבלנו אומדן של 60. גם כשאוסף הספרים נשאר זהה, הגרלות שונות יכולות לתת תוצאות שונות.",
  },
  en: {
    title: "Round two · How can every book have the same chance?",
    question: "Return all the cards and shuffle each pile separately. Draw 20 cards at random without replacement. Choose a split between shelves A and B before opening the explanations. What fraction of each shelf will you sample?",
    options: ["10 from each shelf", "5 from A and 15 from B", "15 from A and 5 from B"],
    feedback: [
      "The piles contribute equal numbers, but a book on A is three times as likely to be drawn as one on B.",
      "Every book has a one-in-ten chance. B has three times as many books, so draw three times as many cards from B.",
      "The smaller shelf gets most of the places. A book on A is nine times as likely to be drawn as one on B.",
    ],
    challenge: "Using the equal-chance plan, you draw 3 poetry books from A and 4 from B. What is your new estimate? Does the difference mean the library collection must have changed?",
    reveal: "Check the new estimate",
    answer: "Each sampled book represents ten books. The estimate is 70 poetry books. The earlier estimate was 60. Two random draws can give different results even when exactly the same books are on the shelves.",
  },
  ar: {
    title: "جولة ثانية · كيف نعطي كل كتاب فرصة متساوية؟",
    question: "أعيدوا البطاقات واخلطوا بطاقات كل رفّ على حدة. اسحبوا 20 بطاقة عشوائيًا من دون إرجاع أي بطاقة أثناء السحب. اختاروا طريقة التوزيع بين الرفّين أ وب قبل فتح الشروح. ما الكسر الذي تمثّله العيّنة من كتب كل رفّ؟",
    options: ["10 من كل رفّ", "5 من أ و15 من ب", "15 من أ و5 من ب"],
    feedback: [
      "عدد البطاقات متساوٍ، لكن فرصة اختيار كتاب من أ تساوي ثلاثة أمثال فرصة اختيار كتاب من ب.",
      "لكل كتاب فرصة واحدة من عشر. عدد الكتب في ب ثلاثة أمثال عددها في أ، لذلك نسحب منه ثلاثة أمثال عدد البطاقات.",
      "خصّصنا معظم العيّنة للرفّ الأصغر. فرصة اختيار كتاب من أ تساوي تسعة أمثال فرصة اختيار كتاب من ب.",
    ],
    challenge: "باستخدام الخطة التي تساوي بين الفرص، وجدتم في العيّنة 3 دواوين شعر من أ و4 من ب. ما التقدير الجديد؟ هل يعني اختلاف التقدير أن كتب المكتبة تغيّرت بالضرورة؟",
    reveal: "تحقّقوا من التقدير الجديد",
    answer: "كل كتاب في العيّنة يمثّل عشرة كتب. نقدّر أن في المكتبة 70 ديوان شعر. كان التقدير السابق 60 ديوانًا. قد تختلف نتائج سحبتين عشوائيتين حتى لو بقيت الكتب نفسها على الرفّين.",
  },
  ru: {
    title: "Второй раунд · Как дать каждой книге равный шанс?",
    question: "Верните все карточки и перемешайте каждую стопку отдельно. Вытяните наугад 20 карточек без возвращения. Прежде чем открыть пояснения, решите, сколько взять с каждой полки. Какая доля книг с каждой полки попадёт в выборку?",
    options: ["По 10 с каждой полки", "5 с полки А и 15 с полки Б", "15 с полки А и 5 с полки Б"],
    feedback: [
      "С обеих полок берут поровну, но у книги с полки А в три раза больше шансов попасть в выборку.",
      "У каждой книги один шанс из десяти. На полке Б втрое больше книг, поэтому и карточек с неё берём втрое больше.",
      "Большинство мест отдали меньшей полке. У книги с полки А в девять раз больше шансов попасть в выборку, чем у книги с полки Б.",
    ],
    challenge: "При равных шансах в выборке оказалось 3 сборника стихов с полки А и 4 с полки Б. Какова новая оценка? Означает ли разница, что состав библиотеки обязательно изменился?",
    reveal: "Проверьте новую оценку",
    answer: "Каждая выбранная книга представляет десять книг. Получаем примерно 70 сборников стихов. Первая оценка была 60. Две случайные выборки могут дать разные результаты, даже если на полках стоят те же книги.",
  },
};

export function SamplingPlan({ locale }: { locale: Locale }) {
  const t = plans[locale];
  return <section aria-label={t.title}>
    <h3>{t.title}</h3>
    <p>{t.question}</p>
    {[10, 5, 15].map((a, i) => <details key={a}>
      <summary>{t.options[i]}</summary>
      <p><bdi dir="ltr">{a}/50 {a === 5 ? "=" : ">"} {20-a}/150</bdi></p>
      <p>{t.feedback[i]}</p>
    </details>)}
    <p>{t.challenge}</p>
    <details>
      <summary>{t.reveal}</summary>
      <p><bdi dir="ltr">(3 + 4) × 10 = 70</bdi></p>
      <p>{t.answer}</p>
    </details>
  </section>;
}
