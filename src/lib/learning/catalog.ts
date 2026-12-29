import type { ContentLang } from "../i18n/config";
import { editorialPublic } from "./editorial-supplement";
import additionalLessons from "./additional-lessons.json";
import editorialSnapshot from "./editorial-lesson-snapshot.json";
import { reviewedLesson } from "./editorial-lesson-review";
import sequences from "./lesson-sequences.json";
// Public editorial catalogue. Answer keys and printable originals live in server-only modules.
export const bands = [
  "גן 2–3",
  "גן 3–4",
  "גן 4–5",
  "גן 5–6",
  "א׳–ג׳",
  "ד׳–ו׳",
  "ז׳–ט׳",
  "י׳–י״ב",
  "אקדמיה",
] as const;
export const centers = {
  parents: [
    "מרכז ההורים",
    "פעילויות למשפחה, תכנון שבוע ושיתוף בחירה עם הילדים.",
  ],
  psychometric: [
    "הכנה לפסיכומטרי",
    "תרגול מקורי בחשיבה כמותית ובקריאת טיעון. חומרי ההכנה הרשמיים זמינים אצל המרכז הארצי.",
  ],
  calculators: [
    "מחשבונים ללמידה",
    "הסבר ודוגמה גלויים לפני שמחשבים תוצאה אישית.",
  ],
  learn: [
    "ספריית הלמידה",
    "חפשו לפי נושא או בחרו גיל. בכל יחידה יש הסבר ודוגמה פתוחה לקריאה.",
  ],
  worksheets: [
    "דפי עבודה להדפסה",
    "עיינו בדוגמה ובחרו דף לתרגול בבית, בגן או בכיתה.",
  ],
  games: [
    "משחקי למידה",
    "בוחרים משחק ומתחילים מיד, בלי הרשמה. בכל משחק יש רמות, ניקוד וכוכבים.",
  ],
  kindergarten: [
    "מרכז הגן",
    "פעילויות קצרות לחושים, לתנועה, לרגשות ולהכנה לכיתה א׳, לפי גיל.",
  ],
  teachers: [
    "חדר המורים",
    "בחרו נושא, קראו דוגמה והפיקו כרטיסי חזרה או מערך שיעור שאפשר להתאים לכיתה.",
  ],
  students: [
    "מרכז הסטודנטים",
    "כלים ללמידה עצמאית, חזרה למבחן ותרגול חשיבה כמותית.",
  ],
  bagrut: [
    "תרגול לבגרות",
    "תרגילים מקוריים והסברים בנושאים מהתיכון. אלו חומרי תרגול עצמאיים.",
  ],
  calendars: [
    "לוחות שנה ללמידה",
    "חופשות בית הספר ומקורות ללוחות האקדמיים לפי מוסד.",
  ],
  tools: [
    "כלים ליצירה ולתרגול",
    "בחרו יחידה והפיקו פעילות או גרסת תרגול חדשה מתוך החומר שלה.",
  ],
  "ai-helper": [
    "עוזר הלמידה",
    "בחרו יחידה לבקשת הסבר המותאם לגיל. כששירות הבינה המלאכותית אינו זמין יוצג רמז מערכתי.",
  ],
} as const;
export type Center = keyof typeof centers;
/**
 * Hebrew search titles and descriptions for the hubs. The visible heading stays the
 * short hub name; these say what a searcher gets, in the words people search with.
 */
export const centerSearch: Partial<Record<Center, readonly [string, string]>> = {
  learn: [
    "שיעורים מוסברים מהגן ועד התיכון – הסבר, דוגמה ותרגול",
    "אלפי שיעורים קצרים בעברית לפי גיל ומקצוע: חשבון, עברית, אנגלית, מדעים ועוד. בכל שיעור הסבר פשוט, דוגמה פתורה, טעות נפוצה ותרגול עם פתרון.",
  ],
  worksheets: [
    "דפי עבודה להדפסה עם תשובות – לפי כיתה ומקצוע",
    "דפי עבודה להדפסה מהגן ועד התיכון, עם תצוגה מקדימה ודף תשובות: חשבון, עברית, אנגלית, מדעים וגאוגרפיה. בוחרים כיתה ומקצוע ומדפיסים.",
  ],
  games: [
    "משחקי למידה לילדים – חשבון, עברית, אנגלית ומדעים",
    "משחקי למידה אמיתיים מהגן ועד חטיבת הביניים: ניקוד, רמות, לבבות וטיימר. משחקים בחשבון, בעברית, באנגלית, במדעים ובחשיבה, בטלפון ובמחשב.",
  ],
  kindergarten: [
    "פעילויות לגן ודפי עבודה לגננות – לפי גיל ונושא",
    "פעילויות קצרות לגן לפי גיל: חושים, תנועה, רגשות, ספירה והכנה לכיתה א׳. כולל דפי צביעה להדפסה, שירים ומשחקי קשב למפגש הבוקר.",
  ],
  teachers: [
    "מערכי שיעור ודפי עבודה למורים – מוכנים להדפסה",
    "מערכי שיעור עם דוגמה פתורה וטעות נפוצה, דפי עבודה מדורגים עם תשובות ושאלת בדיקה לסוף השיעור. לפי כיתה ומקצוע, מוכנים לכיתה.",
  ],
  parents: [
    "למידה בבית עם הילדים – פעילויות, דפי עבודה ומשחקים",
    "רעיונות לעשר דקות של למידה משותפת בבית, דפים להדפסה עם תשובות ומשחקי למידה לפי גיל, כדי לעזור לילדים בלי לחץ.",
  ],
  students: [
    "תרגול וחזרה למבחנים – כלים ללמידה עצמאית",
    "כלים ללמידה עצמאית: תרגול עם פתרונות מלאים, חזרה למבחן, מחשבונים עם הסבר ותרגול חשיבה כמותית.",
  ],
  bagrut: [
    "תרגול לבגרות עם הסברים ופתרונות מלאים",
    "תרגילים מקוריים לתלמידי תיכון עם הסבר, דוגמה פתורה ופתרון מלא, בנושאים שנבחנים בבגרות. חומרי תרגול עצמאיים לחזרה לפני הבחינה.",
  ],
  calendars: [
    "לוח חופשות בית הספר ולוחות שנה אקדמיים",
    "חופשות בית הספר, מועדי בחינות ולוחות השנה של האוניברסיטאות והמכללות בישראל, לפי מוסד ותאריך, עם קישור למקור הרשמי.",
  ],
  tools: [
    "מחשבונים וכלי תרגול לתלמידים – עם הסבר ודוגמה",
    "מחשבונים לתלמידים במתמטיקה, בפיזיקה ובכסף: מהירות, אחוזים, הנחות, משולשים ועוד. כל כלי מציג הסבר ודוגמה פתורה לפני התוצאה.",
  ],
  calculators: [
    "מחשבונים לתלמידים – עם הסבר ודוגמה פתורה",
    "מחשבונים ללמידה שמראים את הדרך ולא רק את התשובה: הסבר, נוסחה ודוגמה פתורה לפני שמחשבים תוצאה אישית.",
  ],
  psychometric: [
    "הכנה לפסיכומטרי – תרגול בחשיבה כמותית ומילולית",
    "תרגול מקורי לפסיכומטרי בחשיבה כמותית ובקריאת טיעון, עם הסבר לכל שאלה. חומרי ההכנה הרשמיים זמינים אצל המרכז הארצי לבחינות ולהערכה.",
  ],
};

/** Title and description for a hub's search snippet: the Hebrew search copy, or the translated hub name. */
export function hubSearchCopy(center: Center, t: ((he: string) => string) & { locale?: string } = (he) => he) {
  const search = centerSearch[center];
  if (search && (t.locale ?? "he") === "he") return [search[0] + " | KitaAlef", search[1]] as const;
  const [title, desc] = centers[center];
  return [t(title) + " | KitaAlef", t(desc)] as const;
}
export type Resource = {
  sourceGuide?: { slug: string; title: string; version: string };
  slug: string;
  title: string;
  subject: string;
  band: string;
  intro: string;
  searchDescription?: string;
  example: string;
  method?: string;
  pitfall?: string;
  centers: Center[];
  /**
   * Language of the lesson text when it is not Hebrew: Arabic lessons for Arabic-speaking
   * students, Russian lessons for Russian-speaking students and new immigrants.
   */
  lang?: ContentLang;
};
function unit(
  slug: string,
  title: string,
  subject: string,
  age: number,
  intro: string,
  example: string,
  sections: Center[] = [],
): Resource {
  return {
    slug,
    title,
    subject,
    band: bands[age],
    intro,
    example,
    centers: [
      "worksheets",
      "tools",
      "ai-helper",
      ...sections,
      ...(age <= 4 ? ["parents" as const] : []),
      ...(["linear-equations", "triangle-area", "median", "map-scale"].includes(
        slug,
      )
        ? ["psychometric" as const]
        : []),
      ...(slug === "weighted-grade" ? ["calculators" as const] : []),
    ],
  };
}
const catalogue: Resource[] = [
  ...(additionalLessons as Resource[]),
  unit(
    "school-year",
    "לוח החופשות השנתי להדפסה",
    "לוח שנה",
    4,
    "לומדים לקרוא תאריך ולתכנן את השבוע סביב חופשות בתי הספר היסודיים בלוח החינוך העברי בתשפ״ז.",
    "מצאו את היום האחרון של חופשת חנוכה ואת יום החזרה ללימודים.",
    ["teachers"],
  ),
  unit(
    "garden-lights",
    "חלון של אור לחנוכה",
    "יצירה וחגים",
    2,
    "גוזרים בעזרת מבוגר חלונות מנייר צבעוני, מצמידים נייר שקוף צבעוני ותולים באור יום. משווים את הצבע על השולחן לזה שעל החלון.",
    "הניחו שקף צהוב על שקף כחול. איזה צבע מופיע בשטח החופף?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "garden-labels",
    "תגי שם וסימנים בגן",
    "סביבה אוריינית",
    1,
    "מציירים סמל אישי בכרטיס ריק ומבקשים ממבוגר להוסיף שם ביד אחרי ההדפסה. מדביקים על המגירה ומחפשים אותה יחד.",
    "איזה סמל יעזור למצוא את המגירה גם לפני שיודעים לקרוא?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "garden-week",
    "מתכננים שבוע בגן",
    "תכנון ורצף",
    3,
    "בוחרים סימן למפגש, לחצר ולסיפור. מסדרים יחד את סדר היום ומחליפים פעילות אחת בכל בוקר.",
    "מה קורה קודם, בוחרים ספר או קוראים אותו יחד?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "garden-shapes",
    "צובעים צורה בתוך צורה",
    "צורות וצבעים",
    2,
    "מחפשים צורות מוכרות בתמונה וצובעים לפי בחירה. מתארים במה עיגול שונה ממשולש.",
    "ציירו עיגול גדול והוסיפו בתוכו משולש קטן.",
    ["kindergarten", "teachers"],
  ),
  unit(
    "weighted-grade",
    "מחשבון ציון משוקלל",
    "חישוב ציונים",
    8,
    "ציון סופי מתקבל מחיבור הציונים לאחר הכפלת כל ציון במשקלו היחסי. אפשר לחשב כאן משקל של מבחן ועבודה משלימה.",
    "אם המבחן שווה 60% והעבודה 40%, מכפילים את ציון המבחן ב־0.6 ואת ציון העבודה ב־0.4.",
    ["students", "bagrut"],
  ),
  unit(
    "texture-pairs",
    "שני חפצים שמרגישים דומים",
    "חושים",
    0,
    "בישיבה משותפת מניחים מטלית רכה וכף עץ גדולה. המבוגר מתאר תחושה אחת והילד מצביע או נוגע. משתמשים בחפצים גדולים ובהשגחת מבוגר.",
    "מלטפים מגבת ובוחרים איזו מילה מתאימה לה: רכה או חלקה.",
    ["kindergarten", "teachers"],
  ),
  unit(
    "movement-patterns",
    "קצב שחוזר במעגל",
    "תנועה ומנייה",
    1,
    "בונים רצף קצר בעזרת הגוף. המבוגר מדגים לאט, עוצר לפני התנועה האחרונה ומחכה שהילדים ישלימו.",
    "מחיאה, צעד, מחיאה, צעד. איזו תנועה תפתח את הסיבוב הבא?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "feeling-cards",
    "כרטיסי רגשות לשעת סיפור",
    "למידה רגשית",
    2,
    "עוצרים בסיפור כשהדמות מקבלת חדשות. מזמינים את הילדים להציע רגש ולמצוא רמז בהבעה או במילים. אפשר גם לבחור בלי לדבר.",
    "הבובה חיכתה לחבר והוא הגיע. אילו שתי הבעות אפשר לצייר לה?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "name-sounds",
    "שומעים את הצליל הראשון",
    "מוכנות לקריאה",
    3,
    "אומרים שם של חפץ מוכר ומאריכים את הצליל הראשון. מחפשים חפץ אחר שפותח באותו צליל ומציירים את שניהם.",
    "מה נשמע דומה בתחילת המילים שמש ושעון?",
    ["kindergarten", "teachers"],
  ),
  unit(
    "line-trails",
    "שבילי עיפרון וצורות",
    "מוטוריקה עדינה",
    3,
    "מתחילים בתנועה גדולה באוויר ועוברים לדף. מציירים מסלול ישר, גלי ומשונן ומספרים מי יכול ללכת בו.",
    "הוליכו אצבע בגלים קטנים כמו סירה ואז ציירו את המסלול.",
    ["kindergarten", "teachers"],
  ),
  unit(
    "number-bonds",
    "חברים לעשר",
    "מתמטיקה",
    4,
    "מפרקים עשר לשתי קבוצות. כשמוסיפים פריט לקבוצה אחת ומעבירים אותו מהשנייה, הסכום נשאר עשר.",
    "יש שש אבנים בקופסה. כמה אבנים נוסיף כדי להגיע לעשר?",
    ["teachers"],
  ),
  unit(
    "hebrew-roots",
    "משפחת מילים ושורש",
    "עברית",
    5,
    "מחפשים במילים קרובות אותיות חוזרות וקשר של משמעות. אחר כך בודקים אם מילה דומה באמת שייכת למשפחה.",
    "מה מחבר בין כותב, מכתב וכתיבה?",
    ["teachers"],
  ),
  unit(
    "english-directions",
    "מפת כיוונים באנגלית",
    "אנגלית",
    5,
    "מציירים מפה קטנה ומתארים מסלול בעזרת מילות כיוון. בן זוג עוקב אחרי ההנחיות ובודק היכן הגיע.",
    "Read: Turn left at the school. איזו פנייה צריך לסמן?",
  ),
  unit(
    "linear-equations",
    "מאזנים משוואה",
    "אלגברה",
    6,
    "כדי לשמור על השוויון מבצעים אותה פעולה בשני האגפים. מתחילים בביטול התוספת וממשיכים לחלוקה במקדם.",
    "במשוואה 2x + 3 = 11 מחסרים 3 משני האגפים.",
  ),
  unit(
    "triangle-area",
    "מהמלבן לשטח המשולש",
    "גאומטריה",
    6,
    "שני משולשים ישרי זווית חופפים יוצרים מלבן. מכאן מתקבלת מחצית מכפלת הבסיס בגובה המאונך לו.",
    "בסיס באורך 8 וגובה 3 יוצרים מלבן בשטח 24. מה שטח חציו?",
    ["bagrut"],
  ),
  unit(
    "source-reading",
    "מי כתב את המקור?",
    "היסטוריה",
    7,
    "פותחים בקריאת תאריך, מחבר וקהל יעד. מפרידים בין תיאור של מה שאירע לבין הפרשנות של הכותב.",
    "השוו בין יומן אישי למודעה ציבורית שנכתבו באותו יום.",
    ["bagrut"],
  ),
  unit(
    "bible-dialogue",
    "קוראים דיאלוג מקראי",
    "תנ״ך",
    6,
    "מסמנים מי הדובר, למי נאמר המשפט ואיך התגובה משנה את השיחה. מבססים מסקנה על מילה בפסוק.",
    "קראו בראשית ג׳, ט׳. מי שואל את השאלה ולמי היא מופנית?",
  ),
  unit(
    "story-viewpoint",
    "אותו אירוע משתי נקודות מבט",
    "ספרות",
    7,
    "מספר בגוף ראשון יודע מה הוא עצמו ראה והרגיש. כתיבה מחדש מנקודת מבט אחרת מגלה פרטים שחסרו.",
    "כתבו על צלצול הדלת פעם מנקודת מבט של האורחת ופעם של המארח.",
    ["bagrut"],
  ),
  unit(
    "civic-rights",
    "זכות, טענה ונימוק",
    "אזרחות",
    7,
    "מפרידים בין עובדה, עמדה ועיקרון אזרחי. בטיעון מנומק מקשרים את פרטי האירוע לזכות שמבקשים להגן עליה.",
    "ספרייה קהילתית מבקשת הצעות לשיפור הנגישות. איזו זכות עומדת במרכז?",
    ["bagrut"],
  ),
  unit(
    "science-observation",
    "תצפית מבוקרת באור וצל",
    "מדעים",
    5,
    "מעמידים חפץ במרחק קבוע ממסך ומשנים רק את מרחק הפנס. מתעדים את גודל הצל בכל ניסיון.",
    "מה נשאיר קבוע כדי שנוכל להשוות בין הצללים?",
    ["teachers"],
  ),
  unit(
    "average-speed",
    "מהירות ממוצעת",
    "פיזיקה",
    7,
    "מחלקים את הדרך הכוללת בזמן הכולל, כולל עצירות. בודקים שהיחידות מתאימות לפני ההצבה.",
    "רוכבת עברה 12 ק״מ בשעתיים. הממוצע הוא 6 קמ״ש.",
    ["bagrut", "students"],
  ),
  unit(
    "matter-states",
    "מוצק, נוזל וגז",
    "כימיה",
    6,
    "עוקבים אחרי מצבי הצבירה של מים בחיי היום יום. שינוי מצב צבירה יכול להתרחש בלי שינוי בזהות החומר.",
    "טיפה הופיעה על כוס קרה. מאיזה מצב הגיעה?",
    ["teachers"],
  ),
  unit(
    "leaf-observation",
    "מה אפשר ללמוד מצורת העלה?",
    "ביולוגיה",
    5,
    "משווים עלים שנשרו ומתעדים צורה, שפה ועורקים. מבחינים בין תיאור שאפשר לראות לבין השערה.",
    "כתבו תיאור לעלה כך שחבר יוכל לזהות אותו בין שלושה עלים.",
  ),
  unit(
    "map-scale",
    "קנה מידה ומרחק",
    "גאוגרפיה",
    6,
    "קנה מידה מתאר יחס בין אורך על המפה לבין מרחק בשטח. ממירים לאותן יחידות לפני הכפלה.",
    "בסרגל המפה כל סנטימטר מייצג שני קילומטרים. מה מייצגים שלושה סנטימטרים?",
  ),
  unit(
    "coding-loops",
    "חושבים בלולאות",
    "יסודות המחשב",
    5,
    "לולאה חוזרת על קבוצה של הוראות. לפני ההפעלה מנבאים כמה פעולות יתבצעו ועוקבים אחריהן על דף.",
    "חוזרים שלוש פעמים על שתי מחיאות. כמה מחיאות נשמע?",
  ),
  unit(
    "median",
    "חציון מול ממוצע",
    "סטטיסטיקה",
    8,
    "מסדרים תצפיות מהקטנה לגדולה. החציון מציין את המרכז לפי סדר, ולכן ערך קיצון משפיע עליו אחרת מאשר על הממוצע.",
    "בנתונים 2, 4, 5, 6, 23 הערך האמצעי הוא 5.",
    ["students", "bagrut"],
  ),
  unit(
    "opportunity-cost",
    "המחיר של בחירה",
    "כלכלה",
    8,
    "עלות אלטרנטיבית היא הערך של האפשרות הבאה שעליה ויתרנו. מזהים את החלופות לפני שבוחרים.",
    "שעת פנאי יכולה לשמש לעבודה או ללימוד. על מה מוותרים בכל חלופה?",
    ["students"],
  ),
  unit(
    "weekly-budget",
    "בונים תקציב לשבוע",
    "אוריינות פיננסית",
    6,
    "מחלקים סכום זמין להוצאות קבועות, בחירה וחיסכון. בודקים אם התכנית עדיין מתאימה כשהמחיר משתנה.",
    "מתוך 80 שקלים שומרים 20 לחיסכון. מה נשאר לתכנן?",
  ),
  unit(
    "digital-source",
    "בודקים מקור דיגיטלי",
    "אוריינות דיגיטלית",
    6,
    "לפני שמסתמכים על מידע מחפשים מחבר, תאריך והפניה למקור. משווים את הטענה לפרסום עצמאי נוסף.",
    "מצאתם תרשים בלי תאריך. איזו שאלה כדאי לשאול לפני השימוש בו?",
    ["students", "teachers"],
  ),
  unit(
    "study-plan",
    "תכנית חזרה למבחן",
    "מיומנויות למידה",
    8,
    "מחלקים את החומר לנושאים ומקדישים זמן לשליפה מהזיכרון. חוזרים מאוחר יותר כדי לבדוק מה נשמר.",
    "בחרו נושא, כתבו מה אתם זוכרים והשלימו פער אחד בעזרת הסיכום.",
    ["students", "bagrut"],
  ),
];
const additions: Record<string, { method: string; pitfall: string }> =
  sequences;
export const resources = catalogue.map((lesson) => {
  const sequence = additions[lesson.slug];
  if (!sequence) return lesson;
  return {
    ...lesson,
    method: lesson.method ?? sequence.method,
    pitfall: lesson.pitfall ?? sequence.pitfall,
  };
});
export const allResources = () => resources.concat(editorialPublic().lessons);
/**
 * Lessons published from the editorial database, copied from their public pages on 2026-12-23,
 * with the reviewed age band and subject applied.
 * The database copy always wins. The snapshot only lets a worksheet written in the repository name
 * one of these lessons as its topic and still resolve where the database is empty (tests, a cold start).
 * It is not part of allResources(), so catalogue counts, listings and sitemaps are unchanged.
 */
export const editorialSnapshotLessons = (editorialSnapshot as Resource[]).map(reviewedLesson);
export function findResource(slug: unknown) {
  return (
    resources.find((r) => r.slug === slug) ??
    editorialPublic().lessons.find((r) => r.slug === slug) ??
    editorialSnapshotLessons.find((r) => r.slug === slug)
  );
}
export const actions = [
  "account",
  "calculate",
  "download",
  "print",
  "share",
  "rate",
  "save",
  "generate",
  "solve",
  "play",
  "ai",
  "report",
  "send",
] as const;
export type Action = (typeof actions)[number];
export const labels: Record<Action, string> = {
  account: "פתיחת האזור שלי",
  calculate: "חישוב ציון סופי",
  download: "הורדת קובץ",
  print: "הדפסה",
  share: "שיתוף קישור",
  rate: "דירוג",
  save: "שמירה באוסף",
  generate: "יצירת פעילות",
  solve: "פתרון תרגיל",
  play: "משחק",
  ai: "בקשת הסבר",
  report: "דיווח על בעיה",
  send: "שיתוף עם לומד",
};
export const personas = [
  "הורה",
  "מורה",
  "גננת או גנן",
  "תלמיד/ה בוגר/ת",
  "סטודנט/ית",
] as const;

export const mathTopics = [
  "number-bonds",
  "linear-equations",
  "triangle-area",
  "average-speed",
  "map-scale",
  "coding-loops",
  "weekly-budget",
  "median",
] as const;
export const supportsSheet = (slug: string) =>
  mathTopics.some((s) => s === slug);
