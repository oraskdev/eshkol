type ResourceTable = { caption: string; headers: string[]; rows: string[][] };

const tables: Record<string, ResourceTable> = {
  "unit-train-joints": {
    caption: "שש משבצות רצופות ושלושה כרטיסים. כל אות חוזרת על פני אותו כרטיס.",
    headers: ["1", "2", "3", "4", "5", "6"],
    rows: [["א", "א", "ב", "ב", "ג", "ג"]],
  },
  "seed-diary-first-seen": {
    caption: "רשימת מיקומי הזרעים שנראה בהם שורשון בעת כל בדיקה",
    headers: ["יום", "מיקומים"],
    rows: [["א", "ד"], ["ב", "ב, ד"], ["ג", "א, ב, ד"]],
  },
  "weather-missing-observer": {
    caption: "יומן התצפיות באותה נקודה בחצר",
    headers: ["שעה", "מצב הבדיקה", "תוצאה"],
    rows: [["9", "בוצעה", "נראו טיפות"], ["10", "לא בוצעה", "אין נתון"], ["11", "בוצעה", "לא נראו טיפות"]],
  },
  "kindergarten-seats-two-empty-ends": {
    caption: "השולחן לפני שהחתול והינשוף מתיישבים",
    headers: ["ליד הדלת", "באמצע", "ליד החלון"],
    rows: [["פנוי", "דוב", "פנוי"]],
  },
  "kindergarten-plate-spacing": {
    caption: "ארבע צלחות בתחילת המשחק",
    headers: ["צלחת א", "צלחת ב", "צלחת ג", "צלחת ד"],
    rows: [["מפית", "מפית", "מפית", "מפית"]],
  },
  "kindergarten-bus-swap-seats": {
    caption: "ארבעת המושבים לפני הנסיעה",
    headers: ["מושב א", "מושב ב", "מושב ג", "מושב ד"],
    rows: [["נטע", "לב", "נור", "פנוי"]],
  },
  "kindergarten-strip-start-line": {
    caption: "שבילים במשבצות שוות. מלבן מלא מסמן נייר ונקודה מסמנת רווח.",
    headers: ["שביל", "א", "ב", "ג", "ד", "ה", "ו"],
    rows: [["דג", "·", "·", "■", "■", "■", "·"], ["סירה", "■", "■", "■", "■", "·", "·"]],
  },
  "kindergarten-between-two-strips": {
    caption: "כרטיסי מועמדים. כל מלבן מסמן משבצת אחת.",
    headers: ["כרטיס", "משבצות"],
    rows: [["א", "■ ■"], ["ב", "■ ■ ■ ■"], ["ג", "■ ■ ■ ■ ■ ■"]],
  },
  "grid-gate-or-garden": {
    caption: "מפת הגינה · המערב משמאל והצפון למעלה",
    headers: ["שורה", "עמודה 2", "עמודה 1", "עמודה 0"],
    rows: [["0", "·", "G", "·"], ["1", "P", "·", "·"]],
  },
  "four-tiles-one-pin": {
    caption: "שש המשבצות שבמסגרת · כל אות היא אריח",
    headers: ["שורה", "עמודה 2", "עמודה 1", "עמודה 0"],
    rows: [["0", "C", "B", "A"], ["1", "F", "E", "D"]],
  },
  "grid-detect-swapped-coordinates": {
    caption: "מפת המחסן · האות היא תכולת התא",
    headers: ["שורה", "עמודה 2", "עמודה 1", "עמודה 0"],
    rows: [["0", "C", "B", "A"], ["1", "F", "E", "D"], ["2", "I", "H", "G"]],
  },

  "question-to-register": {
    caption: "שלושה מפגשים בחלל העבודה",
    headers: ["מפגש", "משתתפים", "כרטיסים שנמסרו"],
    rows: [
      ["א", "4", "2"],
      ["ב", "7", "1"],
      ["ג", "5", "3"],
    ],
  },
  "paper-denominator-audit": {
    caption: "שני סבבים בתרגיל המדומה",
    headers: ["סבב", "מתחילים", "מסיימים", "מצליחים"],
    rows: [
      ["א", "10", "8", "6"],
      ["ב", "10", "6", "6"],
    ],
  },
  "grade-four-map-address": {
    caption: "מפת השכונה · הצפון למעלה",
    headers: ["שורה", "3 · מזרח", "2", "1 · מערב"],
    rows: [
      ["א", "ג", "·", "·"],
      ["ב", "ד", "·", "ס"],
      ["ג", "·", "·", "·"],
    ],
  },
  "grade-four-map-detour": {
    caption: "מפת המעקף · הצפון למעלה",
    headers: ["שורה", "3 · מזרח", "2", "1 · מערב"],
    rows: [
      ["א", "·", "·", "·"],
      ["ב", "מ", "חסם", "ש"],
      ["ג", "·", "·", "·"],
    ],
  },
  "library-half-symbol": {
    caption: "השאלות הספרים לפי יום",
    headers: ["יום", "תרשים בסמלים"],
    rows: [
      ["יום א", "●  ●"],
      ["יום ב", "●  ●  ◑"],
      ["יום ג", "●  ●  ●"],
    ],
  },
  "two-poster-legends": {
    caption: "גלויות שנאספו בשתי הקבוצות",
    headers: ["קבוצה", "גלויות לכוכב", "תרשים"],
    rows: [
      ["רקפת", "6", "★  ★  ★"],
      ["חצב", "3", "★  ★  ★  ★  ★"],
    ],
  },
  "front-view-voxel": {
    caption: "גובה המגדל בכל מקום",
    headers: ["מיקום", "עמודה א", "עמודה ב", "עמודה ג"],
    rows: [
      ["שורה קדמית", "2", "3", "0"],
      ["שורה אחורית", "4", "1", "2"],
    ],
  },
  "hidden-tower-bounds": {
    caption: "המידע שבידי הצופה מלפנים",
    headers: ["עמודה", "גובה החזית בקוביות"],
    rows: [
      ["א", "2"],
      ["ב", "3"],
    ],
  },
  "reservoir-intermediate-level": {
    caption: "תנועת המים בשלושה סבבים",
    headers: ["סבב", "נכנסו", "יצאו"],
    rows: [
      ["ראשון", "2", "7"],
      ["שני", "1", "5"],
      ["שלישי", "8", "2"],
    ],
  },
  "reservoir-missing-entry": {
    caption: "רישומי המכל ומד המפלס",
    headers: ["סבב", "פתיחה", "כניסה", "יציאה", "מד בסיום"],
    rows: [
      ["א", "10", "?", "4", "12"],
      ["ב", "12", "5", "3", "12"],
    ],
  },
};

export function worksheetTable(slug: string) {
  return Object.hasOwn(tables, slug) ? tables[slug] : undefined;
}

export function symbolDescription(row: string) {
  if (row.includes("★")) return row.split("★").length - 1 + " כוכבים";
  if (row.includes("●"))
    return (
      row.split("●").length -
      1 +
      " עיגולים מלאים" +
      (row.includes("◑") ? " וחצי עיגול" : "")
    );
}
