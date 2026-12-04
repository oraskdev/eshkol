// Each strip represents the opening task in the corresponding printed worksheet.
// Cells are laid out in mathematical reading order, including inside an RTL page.
export const arithmeticCards: Record<string, { cells: string[]; label: string }> = {
  "count-button-tray": { cells: ["● ● ●", "2", "3", "5"], label: "ספרו את הכפתורים והקיפו את הספרה המתאימה." },
  "count-duck-pond": { cells: ["●  ●", "1", "2"], label: "שני עיגולים מייצגים את הברווזים באגם. בחרו ספרה." },
  "count-step-stones": { cells: ["1", "2", "□", "4", "5"], label: "עברו באצבע מאבן לאבן וכתבו את המספר החסר." },
  "count-bowl-compare": { cells: ["● ●", "● ● ● ●"], label: "קערה א מימין וקערה ב משמאל. חברו פרי לפרי." },
  "count-shape-post": { cells: ["△ △", "○ ○ ○", "2", "3"], label: "מתחו קו מכל קבוצה אל הספרה המתאימה לה." },
  "count-dot-domino": { cells: ["●", "● ● ● ●"], label: "כתבו 1 ליד החצי שבו נקודה אחת." },
  "count-chair-guests": { cells: ["● ● ●", "□ □"], label: "מתחו קו מכל אורחת לכיסא פנוי. סמנו מי עוד מחכה." },
  "count-ribbon-order": { cells: ["1", "2", "3", "4"], label: "צבעו משמאל לימין באדום, בכחול, בירוק ובצהוב." },
  "count-hand-five": { cells: ["1", "2", "3", "4", "5"], label: "געו בכל פעם במספר אחד והרימו עוד אצבע עד כף יד מלאה." },
  "count-beat-counter": { cells: ["1", "2", "3", "4"], label: "הקשיבו למחיאות. געו בספרה שבה נעצרתם." },
  "count-ten-frame": { cells: ["● ● ● ● ●", "● ○ ○ ○ ○"], label: "כל קבוצה היא שורה של חמש. צבעו את המקומות החסרים לעשר." },
  "count-number-jumps": { cells: ["2", "3", "4", "5", "6", "7"], label: "ציירו קשת של צעד אחד שמסתיימת במספר 5." },
  "count-coin-kiosk": { cells: ["2", "+", "1", "=", "□"], label: "חשבו את הסכום בשקלים וכתבו אותו בתיבה." },
  "count-bus-stops": { cells: ["6", "+", "2", "=", "□"], label: "כמה נוסעים באוטובוס אחרי התחנה הראשונה?" },
  "count-pair-socks": { cells: ["○ ○", "○ ○", "○ ○", "○ ○"], label: "כל עיגול מייצג גרב. הקיפו כל זוג יחד." },
  "count-missing-addend": { cells: ["3", "+", "□", "=", "5"], label: "איזה מספר מתאים לתיבה? בדקו בעזרת חמישה אסימונים." },
  "count-tens-bundle": { cells: ["10", "+", "2", "=", "□"], label: "חשבו כמה מקלות באגודה אחת ולצידה שני מקלות." },
  "count-equal-plates": { cells: ["● ● ●", "● ● ● ●"], label: "הוסיפו נקודה לצלחת המתאימה עד שבשתיהן יהיה מספר שווה." },
  "count-double-butterfly": { cells: ["2", "+", "2", "=", "□"], label: "שתי נקודות בכל כנף. כתבו כמה נקודות יש לפרפר בסך הכול." },
  "count-number-calendar": { cells: ["6", "7", "□", "9", "10"], label: "השלימו את היום החסר וסמנו בעיגול את יום הביקור." },
};
