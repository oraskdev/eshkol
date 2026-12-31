"use client";

import { NumericActivity } from "./NumericActivity";
import type { Locale } from "@/lib/i18n/config";
import { seedStoryTitle } from "@/lib/editorial/news-activities";

const copy = {
  he: {
    intro: "לגילי 4–6 בליווי מבוגר. קראו בקול ותנו לילדים להצביע. אלה שלושה ציורים של אותו צמח שעועית בזמנים שונים. המספרים הם שמות הכרטיסים. אחרי המשחק כסו את הציורים ובקשו מהילדים לספר מה השתנה.",
    rounds: ["כרטיס 1", "כרטיס 2", "כרטיס 3"],
    records: ["הקליפה נפתחה. שורש קטן מתעקל כלפי מטה.", "שני עלים פתוחים על הגבעול. מתחתיהם שורשים.", "זרע עם קליפה סגורה. אין שורש בחוץ."],
    questions: ["באיזה כרטיס רואים את הזרע לפני שיצא השורש?", "באיזה כרטיס כבר רואים שורש ועדיין אין עלים?", "איזה כרטיס נשאר לסוף הסיפור?", "כמה עלים פתוחים יש בציור האחרון בסיפור?"],
    reasons: ["בכרטיס 3 הקליפה עדיין סגורה.", "בכרטיס 1 השורש הקטן יצא דרך פתח בקליפה.", "בכרטיס 2 כבר רואים גבעול ועלים מעל השורשים.", "מצביעים על עלה אחד מכל צד של הגבעול וסופרים יחד עד שתיים."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Ages 4–6 with an adult. Read aloud and let the child point. The pictures show the same bean plant at different times. The numbers name the cards. Afterwards, hide the pictures and ask the child to retell the changes.",
    rounds: ["Card 1", "Card 2", "Card 3"],
    records: ["The seed coat has split. A little root curves down.", "Two open leaves sit on a stem with roots below.", "A seed with a closed coat. No root sticks out."],
    questions: ["Which card shows the seed before the root comes out?", "Which card shows a root but no leaves yet?", "Which card belongs at the end of the story?", "How many open leaves are in the last picture of the story?"],
    reasons: ["Card 3 shows the seed coat still closed.", "On card 1 the small root has pushed through a gap in the coat.", "Card 2 shows a stem and leaves above the roots.", "Point to one leaf on each side of the stem and count to two together."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "No answer yet",
  },
  ar: {
    intro: "للأطفال من 4 إلى 6 سنوات مع شخص بالغ. اقرؤوا بصوت عالٍ ودعوا الطفل يشير إلى الصور. هذه نبتة فاصوليا واحدة في أوقات مختلفة. الأرقام لتسمية البطاقات. أخفوا الصور بعد اللعب واطلبوا من الطفل أن يروي ما تغيّر.",
    rounds: ["بطاقة 1", "بطاقة 2", "بطاقة 3"],
    records: ["انشقّ غلاف البذرة وخرج جذر صغير ينحني إلى أسفل.", "ورقتان منبسطتان على ساق وتحتها جذور.", "بذرة غلافها مغلق ولا يظهر جذر خارجها."],
    questions: ["أيّ بطاقة تُظهر البذرة قبل خروج الجذر؟", "في أيّ بطاقة نرى جذرًا ولم تظهر الأوراق بعد؟", "أيّ بطاقة نضعها في نهاية القصة؟", "كم ورقة منبسطة نرى في الصورة الأخيرة من القصة؟"],
    reasons: ["في البطاقة 3 لا يزال غلاف البذرة مغلقًا.", "في البطاقة 1 خرج الجذر الصغير من فتحة في الغلاف.", "في البطاقة 2 نرى ساقًا وأوراقًا فوق الجذور.", "نشير إلى ورقة على كل جانب من الساق ونعدّ معًا حتى اثنين."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع الإجابة", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "Для детей 4–6 лет со взрослым. Читайте вслух, а ребёнок пусть показывает картинки. На них одно и то же растение фасоли в разное время. Номера нужны, чтобы называть карточки. В конце спрячьте картинки и попросите ребёнка рассказать, что изменилось.",
    rounds: ["Карточка 1", "Карточка 2", "Карточка 3"],
    records: ["Оболочка лопнула. Маленький корешок загибается вниз.", "На стебле раскрылись два листочка. Внизу видны корни.", "Оболочка семени целая. Снаружи корешка не видно."],
    questions: ["На какой карточке корешок ещё не появился снаружи?", "Где уже есть корешок, а листьев ещё нет?", "Какую карточку поставим в конец истории?", "Сколько раскрытых листочков на последней картинке в этой истории?"],
    reasons: ["На карточке 3 оболочка семени ещё целая.", "На карточке 1 маленький корешок пробился через оболочку.", "На карточке 2 над корнями видны стебель и листья.", "Покажите по листочку с каждой стороны стебля и вместе сосчитайте до двух."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Начать заново", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

function Bean({ root = false }: { root?: boolean }) {
  return <svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">
    <g transform={root ? "translate(0 -12)" : undefined}>
      <path d="M29 53C19 30 46 13 73 21S103 57 83 68C64 79 58 51 48 58Q35 68 29 53Z" data-part="seed" fill="#c97945" stroke="#603321" strokeWidth="3"/>
      <path d="M36 39Q45 23 66 29" fill="none" stroke="#f7ce91" strokeWidth="5" strokeLinecap="round"/>
      {root ? <>
        <path d="M53 57L57 49L50 45L56 39" fill="none" stroke="#603321" strokeWidth="3"/>
        <path d="M54 53Q73 64 58 81Q52 89 58 98Q45 90 52 77Q61 63 50 57Z" data-part="root" fill="#ffedbd" stroke="#68462d" strokeWidth="2"/>
      </> : <path d="M43 51Q54 44 64 54" fill="none" stroke="#69341c" strokeWidth="4" strokeLinecap="round"/>}
    </g>
  </svg>;
}

function Leaves() {
  return <svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">
    <g stroke="#26552c" strokeWidth="3" strokeLinejoin="round">
      <path d="M60 44Q24 51 13 12Q53 5 60 44Z" data-part="leaf" fill="#8ec850"/>
      <path d="M60 44Q99 47 107 9Q69 5 60 44Z" data-part="leaf" fill="#5ea94d"/>
      <path d="M30 23L60 44L90 21M60 44V66" fill="none"/>
    </g>
    <path d="M60 66Q54 80 61 96M59 70L43 78L37 88M58 78L73 84L79 91M44 78L33 79M71 83L82 81" fill="none" stroke="#744727" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}

const pictures = [<Bean key="root" root />, <Leaves key="leaves" />, <Bean key="seed" />];
const cards = ["1", "2", "3"];

export function SeedStory({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="seed-story" title={seedStoryTitle[locale]} text={copy[locale]} pictures={pictures}
    choices={[cards, cards, cards, ["0", "1", "2", "3"]]} solutions={[2, 0, 1, 2]} />;
}
