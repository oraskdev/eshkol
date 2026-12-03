import "server-only";

import { printText } from "./print-text";
import { studioThemes, type Theme } from "./studio";
const decks: Record<Theme, [string, string][]> = {
  garden: [
    ["שורש", "חלק הצמח שקולט מים מהקרקע"],
    ["עלה", "חלק בצמח הקולט אור"],
    ["זרע", "ממנו עשוי לנבוט צמח חדש"],
    ["גזע", "החלק המרכזי הנושא את ענפי העץ"],
    ["פרח", "בחלק ממנו עשויים להתפתח זרעים"],
    ["ענף", "יוצא מן הגזע ונושא עלים"],
    ["אבן", "חומר קשה שמוצאים בקרקע"],
    ["צל", "אזור שאליו האור נחסם"],
    ["שלולית", "מים שהצטברו בשקע"],
    ["אדמה", "בה נאחזים שורשי הצמח"],
    ["טיפה", "כמות זעירה של מים"],
    ["ניצן", "ממנו עשוי להתפתח עלה או פרח"],
  ],
  numbers: [
    ["זוג", "קבוצה בת שני פריטים"],
    ["תריסר", "שם נוסף לשתים עשרה"],
    ["עשר", "שתי קבוצות של חמש"],
    ["חצי", "חלק אחד משני חלקים שווים"],
    ["רבע", "חלק אחד מארבעה חלקים שווים"],
    ["אפס", "מספר הפריטים בקבוצה ריקה"],
    ["סכום", "תוצאה של חיבור"],
    ["הפרש", "תוצאה של חיסור"],
    ["כפולה", "מספר המתקבל מכפל במספר שלם"],
    ["שארית", "מה שנשאר בחלוקה לקבוצות שלמות"],
    ["חמישה", "מספר האצבעות בכף יד טיפוסית"],
    ["מאה", "עשר עשרות"],
  ],
  words: [
    ["כותרת", "שם היצירה שמופיע בראשה"],
    ["דמות", "משתתפת בעלילה"],
    ["מקום", "התשובה לשאלה היכן"],
    ["זמן", "התשובה לשאלה מתי"],
    ["שאלה", "משפט המבקש מידע"],
    ["תשובה", "מענה לשאלה"],
    ["חרוז", "מילה שסיומה דומה בצליל למילה אחרת"],
    ["אות", "סימן כתוב שמשמש לכתיבת מילים"],
    ["מילה", "יחידת לשון בעלת משמעות"],
    ["פסקה", "קבוצת משפטים סביב רעיון"],
    ["עמוד", "צד אחד של דף בספר"],
    ["מאייר", "יוצר האיורים המלווים את הכתוב"],
  ],
};
export function studioPrint(
  pdf: PDFKit.PDFDocument,
  page: (heading: string) => void,
  slug: string,
  theme: Theme,
) {
  const deck = decks[theme],
    themeName = studioThemes[theme];
  const write = (value: string, x: number, y: number, w: number, size = 16) =>
    printText(pdf.fillColor("#142746").fontSize(size), value, x, y, {
      width: w,
      align: "right",
    });
  const cell = (x: number, y: number, w: number, h: number) =>
    pdf.lineWidth(1).roundedRect(x, y, w, h, 7).strokeColor("#617784").stroke();
  if (slug === "picture-bingo") {
    for (let k = 0; k < 4; k++) {
      page(themeName + " · לוח " + (k + 1));
      for (let i = 0; i < 9; i++) {
        const x = 380 - (i % 3) * 159,
          y = 215 + Math.floor(i / 3) * 118;
        cell(x, y, 155, 110);
        write(deck[(i + k * 3) % 12][0], x + 6, y + 37, 139, 19);
      }
    }
    page("כרטיס מנחה");
    deck.forEach(([term, hint], i) =>
      write(term + " · " + hint, 48, 194 + i * 39, 496, 13),
    );
    return;
  }
  if (slug === "memory-cards" || slug === "shelf-labels") {
    for (const side of slug === "memory-cards" ? [0, 1] : [0]) {
      page(themeName + (side ? " · רמזים" : " · מילים"));
      for (let i = 0; i < 9; i++) {
        const x = 377 - (i % 3) * 162,
          y = 203 + Math.floor(i / 3) * 151;
        cell(x, y, 159, 145);
        write(
          deck[side ? (i * 4) % 9 : i][side],
          x + 10,
          y + 18,
          138,
          side ? 14 : 18,
        );
      }
    }
    return;
  }
  if (slug === "dictation") {
    page("דף הכתבה · " + themeName);
    deck.slice(0, 6).forEach((_, i) => {
      write(String(i + 1), 509, 205 + i * 66, 28);
      pdf
        .moveTo(65, 241 + i * 66)
        .lineTo(498, 241 + i * 66)
        .stroke();
    });
    page("דף הקראה ומפתח · " + themeName);
    deck
      .slice(0, 6)
      .forEach(([term, hint], i) =>
        write(i + 1 + ". " + term + " · " + hint, 50, 211 + i * 62, 486),
      );
    return;
  }
  if (slug === "family-invite") {
    page("הזמנה לגזירה · " + themeName);
    const activity = {
      garden: "נחקור את החצר ונצייר כרטיס תצפית",
      numbers: "נפתור חידת כמויות ונבנה לוח מספרים",
      words: "ניצור סיפור משותף ונאייר את העמוד הראשון",
    }[theme];
    for (const y of [202, 446]) {
      cell(55, y, 480, 215);
      write("הזמנה למפגש משפחות", 75, y + 18, 437, 22);
      write(activity + ".", 75, y + 58, 437);
      write("תאריך ושעה ____________________", 75, y + 108, 437);
      write("מקום המפגש ___________________", 75, y + 150, 437);
    }
    return;
  }
  page("תעודת השתתפות · " + themeName);
  cell(56, 210, 480, 415);
  write("תעודה על דרך הלמידה", 85, 253, 412, 24);
  write("מוענקת ל ______________________", 85, 333, 412);
  write("למדנו יחד בנושא " + themeName + ".", 85, 390, 412);
  write("רגע מהפעילות שנרצה לזכור:", 85, 439, 412);
  write("_____________________________", 85, 485, 412);
  write("תאריך __________   חתימה __________", 85, 547, 412);
}
