// Arcade games built on the shared game engine (src/components/games/engine).
// Same tuple shape as puzzleIndex: [slug, title, description, subject]. Subjects reuse labels
// that already have Arabic, English and Russian translations.
export const arcadeIndex = [
  [
    "balloon-count-pop",
    "בלוני הספירה · משחק ספירה לגן",
    "בלונים ממוספרים עפים למעלה ומפוצצים אותם לפי סדר הספירה: מ־1 עד 5, מ־1 עד 10 ובשלב המאתגר בספירה לאחור מ־10. יש ניקוד, לבבות ושלושה כוכבים.",
    "חשבון",
  ],
  [
    "shape-catch",
    "גשם של צורות · משחק צורות לגן ולכיתה א׳",
    "צורות נופלות מהשמיים ותופסים רק את הצורה המבוקשת: עיגול, ריבוע, משולש, מלבן, מעוין ואליפסה, ובשלב המאתגר צורות לפי מספר הצלעות.",
    "גאומטריה",
  ],
  [
    "number-bond-catch",
    "הסל המשלים · משחק השלמה ל־5, ל־10 ול־20",
    "מזיזים סל ותופסים את המספר שמשלים את התרגיל, למשל 7 ועוד כמה הם 10. שלוש רמות: השלמה ל־5, ל־10 ול־20, והמהירות עולה בכל תרגיל.",
    "חשבון",
  ],
  [
    "addition-race",
    "מרוץ החשבון · חיבור וחיסור במהירות",
    "מרוץ מכוניות שבו כל תשובה נכונה מקדמת אתכם לעבר קו הסיום לפני המכונית היריבה. חיבור עד 10, חיבור וחיסור עד 20 ועד 100.",
    "חשבון",
  ],
  [
    "times-table-meteors",
    "מטאורי לוח הכפל · משחק כפל מהיר",
    "מטאורים עם מספרים נופלים על העיר ויורים רק במטאור שעליו התשובה לתרגיל הכפל. לוחות 2, 5 ו־10, לוחות עד 6 וכל לוח הכפל עד 10×10.",
    "חשבון",
  ],
  [
    "fraction-pizza-shop",
    "פיצריית השברים · זיהוי שברים ושברים שקולים",
    "לקוחות מזמינים חלק מפיצה ומגישים את הפיצה שהחלק הצבוע בה שווה להזמנה: חצאים, שלישים ורבעים, עד שמיניות, ושברים שקולים כמו 1/2 ו־2/4.",
    "שברים",
  ],
  [
    "hebrew-letter-rain",
    "גשם של אותיות · זיהוי אותיות האל״ף־בי״ת",
    "טיפות עם אותיות יורדות ותופסים רק את האות המבוקשת. בשלב הבינוני אותיות דומות כמו ב ו־כ או ד ו־ר, ובשלב המאתגר אותיות סופיות.",
    "עברית",
  ],
  [
    "hebrew-word-builder",
    "בונים מילים · משחק קריאה וכתיבה לכיתות א׳–ב׳",
    "קוראים רמז ובונים את המילה מאותיות מפוזרות לפי הסדר, לפני שנגמר הזמן. מילים של 2–3 אותיות, מילים של ארבע אותיות ומילים ארוכות עם אותיות מסיחות.",
    "עברית",
  ],
  [
    "israel-map-quest",
    "מסע במפת ישראל · משחק גאוגרפיה",
    "מוצאים במפה סכמטית ערים ומקומות בארץ, מירושלים ותל אביב–יפו ועד אילת, החרמון ומצפה רמון. אחרי כל תשובה נכונה מופיעה עובדה קצרה על המקום.",
    "גאוגרפיה",
  ],
  [
    "science-sorting-belt",
    "פס המיון המדעי · חי ודומם, צמחים, יונקים",
    "פריטים יורדים על פס נע ושולחים כל אחד לסל הנכון: חי או דומם, צמח או בעל חיים, יונק או לא יונק. הפס מאיץ ככל שממיינים.",
    "מדעים",
  ],
  [
    "pattern-train",
    "רכבת הדפוסים · משחק חוקיות והיגיון",
    "מגלים את החוקיות בקרונות הרכבת ובוחרים מה מגיע בקרון הריק: דפוסי צורות וצבעים ובשלב המאתגר סדרות מספרים בקפיצות קבועות.",
    "לוגיקה",
  ],
] as const;

/** Existing puzzle pages whose main game now runs on the arcade engine. */
export const REBUILT_GAMES = [
  "ten-bus",
  "garden-memory-pairs",
  "lights-out",
  "sliding-tiles",
  "maze",
  "hanoi",
  "binary-lock",
  "coordinate-hunt",
  // rebuilt in phase 2
  "river-crossing",
  "water-jugs",
  "queens",
  "peg-jump",
  "knight-path",
  "path-sum",
  "balance-scale",
  "change-maker",
  "euclid",
  "target-machine",
  "sort-network",
  "bridge",
  "robot-program",
  "turtle-polygon",
  "fraction-fill",
  "interval-cover",
  "color-map",
  "topological-order",
  "number-bisection",
  "parity-nim",
  "word-chain",
  "logic-code",
] as const;

export const ARCADE_SLUGS: ReadonlySet<string> = new Set<string>([...REBUILT_GAMES, ...arcadeIndex.map(([slug]) => slug)]);
