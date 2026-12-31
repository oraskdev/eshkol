// English examples are original. The check is a second task, with its answer
// kept separate so a reader can attempt it before opening the solution.
export type EnglishExample = {
  title: string;
  problem: string;
  steps: [string, string, string];
  check: string;
  answer: string;
  reason: string;
  companion?: { slug: string; label: string };
};

export const englishExplanations: Record<string, EnglishExample> = {
  "english-phrasal-verb-particle": {
    title: "איך מבקשים לכבות את האורות בלי לחזור על שם העצם?",
    problem: "בסוף החזרה הבמאית אומרת ״Please turn off the lights.״ השחקנים כבר יודעים למה היא מתכוונת. איך מחליפים את האורות בכינוי גוף?",
    steps: [
      "האורות הם המושא של הפעולה. מאחר שיש כמה אורות נבחר בכינוי ״them״.",
      "במשמעות של כיבוי אפשר להפריד בין שני חלקי הפועל. עם שם עצם אפשר לומר גם ״Turn the lights off.״",
      "עם כינוי הגוף ההפרדה הכרחית. מציבים אותו באמצע ומקבלים ״Please turn them off.״",
    ],
    check: "חבילה אחת מחכה במזכירות. כתבו מחדש את ״Please pick up the parcel.״ עם כינוי גוף.",
    answer: "Please pick it up.",
    reason: "החבילה ביחיד ולכן בחרנו בכינוי ליחיד. הוא נכנס בין שני חלקי הפועל. הכלל הזה חל על פעלים צירופיים שניתנים להפרדה.",
  },
  "english-subject-object-questions": {
    title: "מי הזמין את מי למסיבה?",
    problem: "קראנו ״Noa invited Amir.״ נסחו שתי שאלות. התשובה לראשונה תהיה נועה ולשנייה אמיר.",
    steps: [
      "מסתירים את נועה. חסר לנו מי שביצע את הפעולה. מחליפים את השם במילת השאלה ומשאירים את הפועל בעבר. ״Who invited Amir?״",
      "מסתירים את אמיר. נועה נשארת הנושא, והפעם שואלים על מי שקיבל את ההזמנה.",
      "מעבירים את סימון העבר לפועל העזר ומחזירים את הפועל הראשי לצורת הבסיס. ״Who did Noa invite?״",
    ],
    check: "במשפט ״Rami thanked Lior.״ התשובה המבוקשת היא ליאור. איזו שאלה תשאלו בעבר פשוט?",
    answer: "Who did Rami thank?",
    reason: "רמי הוא מי שהודה. השאלה מתייחסת למקבל התודה. אחרי פועל העזר בעבר משתמשים בצורת הבסיס של הפועל הראשי.",
  },
  "english-past-continuous-interrupted": {
    title: "מה קרה כשהאורות כבו?",
    problem: "נגני התזמורת התחילו להתאמן בשש. בשש ורבע האורות כבו באמצע הנגינה. השלימו ״The musicians ___ (play) when the lights ___ (go) out.״",
    steps: [
      "בדקו איזו פעולה כבר התרחשה בשש ורבע. הנגינה התחילה קודם ועדיין נמשכה באותו רגע.",
      "לנושא ברבים מתאימה הצורה ״were playing״. כך מסמנים את הפעילות שהייתה בעיצומה.",
      "כיבוי האורות הוא האירוע שקרה באותו רגע. צורת העבר של ״go״ היא ״went״. המשפט המלא הוא ״The musicians were playing when the lights went out.״",
    ],
    check: "מאיה הייתה באמצע ציור כשהטלפון צלצל. השלימו ״Maya ___ (draw) when the phone ___ (ring).״",
    answer: "Maya was drawing when the phone rang.",
    reason: "מאיה היא נושא ביחיד. הציור נמשך ברקע והצלצול הוא האירוע הנקודתי. המשפט משאיר פתוחה את השאלה אם מאיה המשיכה לצייר אחר כך.",
  },
  "en-will-or-going-to": {
    title: "מתי התקבלה ההחלטה להביא מצלמה?",
    problem: "למסיבת הסיום צריך צלם. תמר התנדבה אתמול. יוסי שומע על הצורך רק עכשיו ומציע עזרה. איך כל אחד מהם יכול לומר שיביא מצלמה?",
    steps: [
      "מסמנים על ציר הזמן את ההחלטה ואת רגע הדיבור. אצל תמר ההחלטה קודמת לשיחה, ואצל יוסי היא מתקבלת במהלכה.",
      "תמר מתארת כוונה שכבר גיבשה. ניסוח מתאים הוא ״I’m going to bring my camera.״",
      "יוסי מציע עזרה ברגע זה. אפשר לשמוע את ההחלטה בתגובה המיידית ״I’ll bring mine!״ בשני המקרים המסיבה עדיין בעתיד.",
    ],
    check: "כבר אתמול החלטתם להכין שלט. השלימו בעזרת צורה שמדגישה תוכנית קודמת ״We ___ make a sign.״",
    answer: "We are going to make a sign.",
    reason: "ההחלטה התקבלה אתמול. גוף ראשון רבים דורש את הצורה ״are״ לפני ״going to״. הבחירה מתארת את הכוונה שכבר הייתה לנו.",
  },
  "en-adjective-order": {
    title: "איך מתארים חפץ אבוד לפי גודל, צבע וחומר?",
    problem: "במחלקת אבדות יש כמה קופסאות. סדרו את המילים ״metal / red / small / box״ לצירוף טבעי באנגלית והוסיפו את המילית המתאימה מבין ״a״ או ״an״.",
    steps: [
      "מאתרים קודם את שם העצם ״box״. הוא יופיע בסוף הצירוף. המילה ״metal״ מתארת את החומר ומופיעה סמוך אליו.",
      "מקובל לשים צבע לפני חומר. כעת יש לנו ״red metal box״.",
      "גודל מופיע בדרך כלל לפני צבע. מוסיפים את התווית לפני הצליל הראשון ומקבלים ״a small red metal box״.",
    ],
    check: "בנו צירוף שמתאר כיסא אחד בעזרת ״wooden / large / chair / blue״. התחילו באחת המילים ״a״ או ״an״.",
    answer: "a large blue wooden chair",
    reason: "הסדר המקובל כאן הוא גודל, צבע, חומר ואז שם העצם. אפשר לבדוק את הסדר מהסוף ולשאול ממה עשוי הכיסא, מה צבעו ומה גודלו.",
  },
  "en-email-sign-off": {
    title: "איך מסיימים בקשה מנומסת למורה?",
    problem: "רוני כותבת למורה ששמה גב׳ גרין כדי לבקש דחייה בהגשת עבודה. היא כתבה ״Hey!״ בתחילת ההודעה וחתמה ״See ya!״. איך מתאימים את המסר לנמענת?",
    steps: [
      "זו פנייה למורה בשם ידוע. פתיחה אפשרית היא ״Dear Ms Green,״ ואחריה מתחילים את הבקשה בשורה חדשה.",
      "רוני צריכה לציין את הפעולה ואת המועד המבוקש. אפשר לכתוב ״Could I submit my project on Friday?״",
      "מסיימים בנימה התואמת לפתיחה, למשל ״Kind regards,״. בשורה הבאה רוני תכתוב את שמה המלא כדי שהמורה תזהה אותה.",
    ],
    check: "כתבתם למנהל המועדון ופתחתם ב־״Dear Mr Jones,״. בחרו חתימה מתאימה מתוך ״Later!״ ו־״Best regards,״.",
    answer: "Best regards,",
    reason: "החתימה מנומסת ומתאימה לפתיחה שנבחרה. מוסיפים את השם בשורה נפרדת. החלופה האחרת מתאימה יותר לשיחה בין חברים קרובים.",
  },
  "en-scanning-details": {
    title: "איך מוצאים את החדר הנכון אחרי שינוי בלוח?",
    problem: "במודעה כתוב ״Art club: Tuesday, Room 12. Drama club: Tuesday, Room 21. Update: Drama club moves to Room 15 this Tuesday only.״ לאיזה חדר יגיע משתתף בחוג הדרמה ביום שלישי הקרוב?",
    steps: [
      "מחפשים את שם חוג הדרמה ולא רק את היום, מפני ששני החוגים מתקיימים באותו יום.",
      "השם מופיע פעמיים. בשורה הראשונה על חוג הדרמה מופיע חדר 21. בהמשך מופיעה המילה ״Update״ שמאותתת על שינוי.",
      "קוראים את מגבלת הזמן ״this Tuesday only״. ביום שלישי הקרוב הולכים לחדר 15. אין במודעה שינוי קבוע.",
    ],
    check: "לפי אותה מודעה, היכן ייפגש חוג הדרמה ביום שלישי בשבוע הבא אם לא יהיו עדכונים נוספים? ענו באנגלית.",
    answer: "Room 21",
    reason: "העדכון נוגע למפגש אחד בלבד. בשבוע הבא חוזרים לחדר הקבוע של חוג הדרמה. חדר 12 שייך לחוג האמנות.",
  },
  "en-its-or-it-is": {
    title: "איך בוחרים בין ״its״ ל־״it’s״ במשפט אחד?",
    problem: "כתבו על רובוט בית הספר והשלימו ״___ time to charge ___ battery.״ באיזה מקום צריך גרש?",
    steps: [
      "מנסים להרחיב את המילה הראשונה. ״It is time״ מציין שהגיע הזמן, ולכן אפשר לקצר את שתי המילים בעזרת גרש.",
      "לפני הסוללה שואלים למי היא שייכת. היא שייכת לרובוט. מילת השייכות נכתבת בלי גרש.",
      "קוראים את המשפט המלא ״It’s time to charge its battery.״ הרחבת המילה הראשונה משמרת את המשמעות. הרחבה כזאת לפני הסוללה לא תיצור משפט תקין.",
    ],
    check: "חתול בדיוק סיים לאכול. השלימו בשתי הצורות הקצרות המתאימות ״___ just finished ___ lunch.״",
    answer: "It’s just finished its lunch.",
    reason: "כאן הקיצור הראשון מתרחב ל־״It has״ כחלק מהזמן הווה מושלם. המילה השנייה מציינת שזו הארוחה של החתול.",
  },
  "english-workshop-lost": {
    title: "איזה תיק מתאים לכל הרמזים?",
    problem: "בפתק כתוב ״My bag is green. It has a yellow star.״ על המדף שלושה תיקים. ״A: green, yellow sun. B: blue, yellow star. C: green, yellow star.״ איזה תיק להחזיר?",
    steps: [
      "המילה ״green״ מתארת את התיק. מסמנים את ״A״ ואת ״C״. התיק הכחול יוצא מהרשימה.",
      "במשפט השני מחפשים צורה וצבע יחד. ״a yellow star״ הוא כוכב צהוב. על תיק ״A״ יש שמש צהובה.",
      "חוזרים לשני המשפטים. רק תיק ״C״ ירוק וגם נושא כוכב צהוב.",
    ],
    check: "״My hat is blue. It has a red fish.״ בחרו כובע וכתבו את האות שלו. ״D: red, blue fish. E: blue, red fish. F: blue, red bird.״",
    answer: "E",
    reason: "בכובע ״D״ הצבעים הפוכים. בכובע ״F״ הצבעים נכונים אבל מצוירת ציפור. רק בכובע ״E״ הדג אדום והכובע כחול.",
    companion: { slug: "english-workshop-choice", label: "בחירת פעילות לפי שני תנאים" },
  },
  "english-workshop-people": {
    title: "מי צריך להביא מברשת?",
    problem: "על הדלת תלוי פתק. ״To the art club: Bring a brush on Monday. From: Dan, the teacher.״ מי צריך להביא מברשת?",
    steps: [
      "מוצאים את ״To״ בתחילת הפתק. אחריה מופיע שם הקבוצה שמקבלת אותו, ״the art club״.",
      "מזהים את הבקשה ״Bring a brush״. היא מופנית למי שקורא את הפתק כחבר בחוג.",
      "המילה ״From״ מציינת שדן כתב את הפתק. לכן חברי חוג האמנות הם שצריכים להביא מברשת.",
    ],
    check: "״To: Tom. Please bring the ball for Mia. From: Sam.״ מי קיבל את הבקשה להביא את הכדור? כתבו את שמו באנגלית.",
    answer: "Tom",
    reason: "השם ״Tom״ בא אחרי ״To״. המילים ״for Mia״ מראות למי הכדור מיועד, ובסוף סם חתם על הבקשה.",
    companion: { slug: "english-workshop-missing", label: "בדיקה אם ההודעה כוללת את כל הפרטים" },
  },
  "english-workshop-place": {
    title: "מה נמצא בין שני חפצים?",
    problem: "שלושה חפצים מונחים בשורה. סדר החפצים משמאל לימין הוא ״a cup, a key, a book״. השלימו ״The ___ is between the cup and the book.״",
    steps: [
      "מסמנים את שני החפצים המוזכרים אחרי ״between״. הכוס נמצאת בתחילת הרשימה והספר בסופה.",
      "המילה ״between״ פירושה בין. מחפשים את החפץ שבאמצע השורה.",
      "באמצע נמצא מפתח. משלימים ״The key is between the cup and the book.״",
    ],
    check: "הסדר משמאל לימין הוא ״a pen, a bell, a box, a map״. העתיקו מילה אחת להשלמה. ״The ___ is between the bell and the map.״",
    answer: "box",
    reason: "מתחילים בפעמון ומתקדמים עד המפה. בדרך פוגשים רק את הקופסה. העט מופיע עוד לפני הפעמון.",
    companion: { slug: "english-workshop-evidence", label: "מציאת המילים שמוכיחות את התשובה" },
  },
  "english-workshop-contrast": {
    title: "מה משתנה אחרי המילה ״but״?",
    problem: "קראו ״I like apples, but I don’t like apple cake.״ האם כדאי להציע לדוברת עוגת תפוחים אם היא רוצה משהו שהיא אוהבת?",
    steps: [
      "בחלק הראשון קוראים ״I like apples״. הדוברת אוהבת תפוחים.",
      "המילה ״but״ מאותתת על ניגוד. עוצרים ומחפשים מה שונה בחלק השני.",
      "המילים ״don’t like״ מתייחסות לעוגת התפוחים. למרות הטעם המשותף, הדוברת אינה אוהבת את העוגה.",
    ],
    check: "״The red kite is big, but it can’t fly. The blue kite is small, but it can fly.״ איזה עפיפון אפשר להעיף? כתבו את הצבע באנגלית.",
    answer: "blue",
    reason: "אחרי תיאור העפיפון האדום מופיע ״can’t fly״. על הכחול כתוב ״can fly״. הגודל לבדו אינו עונה על השאלה.",
    companion: { slug: "english-workshop-time", label: "קריאת שינוי בתוכנית של החוג" },
  },
  "english-workshop-choice": {
    title: "איזה חוג מתאים גם ליום וגם למחיר?",
    problem: "לרוני יש זמן רק ביום שני ותקציב של עד חמישה שקלים. האפשרויות הן ״Art: Monday, 7 shekels. Chess: Tuesday, 4 shekels. Music: Monday, 5 shekels.״",
    steps: [
      "מחפשים ״Monday״. חוג האמנות וחוג המוזיקה מתקיימים ביום המתאים. שחמט מתקיים בשלישי.",
      "משווים רק את מחירי החוגים שנותרו. שבעה שקלים חורגים מהתקציב. חמישה שקלים מתאימים בדיוק.",
      "קוראים שוב את השורה ״Music: Monday, 5 shekels.״ שני התנאים מתקיימים באותו חוג.",
    ],
    check: "אפשר להגיע רק ביום שישי ולשלם עד שישה שקלים. העתיקו את שם החוג המתאים. ״Dance: Friday, 8 shekels. Drama: Friday, 6 shekels. Yoga: Sunday, 3 shekels.״",
    answer: "Drama",
    reason: "חוג הדרמה מתקיים בשישי ועולה בדיוק שישה שקלים. ריקוד יקר מדי ויוגה מתקיימת ביום אחר.",
    companion: { slug: "english-workshop-lost", label: "זיהוי תיק לפי צבע וסמל" },
  },
  "english-workshop-missing": {
    title: "האם אפשר לדעת היכן נפגשים?",
    problem: "כדי להגיע למפגש צריך לדעת יום, שעה ומקום. קראו ״Book club: Thursday at four. Bring a book.״ איזו שאלה כדאי לשלוח למארגנים?",
    steps: [
      "המילה ״Thursday״ מספקת את היום. הצירוף ״at four״ מספק את השעה.",
      "הבקשה ״Bring a book״ מסבירה מה להביא. גם אם רגילים לקרוא בספרייה, הפתק אינו אומר שהמפגש שם.",
      "חסר מקום. אפשר לשאול ״Where do we meet?״ כדי לקבל את הפרט החסר.",
    ],
    check: "״Chess club: Friday in Room 6.״ בחרו שאלה על הפרט החסר והעתיקו אותה. ״Where do we meet?״ או ״What time do we meet?״",
    answer: "What time do we meet?",
    reason: "יום שישי וחדר שש כבר כתובים. המספר שש מופיע ליד ״Room״ ולכן הוא מספר החדר. צריך עדיין לברר את השעה.",
    companion: { slug: "english-workshop-people", label: "זיהוי הנמען והכותב בפתק" },
  },
  "english-workshop-time": {
    title: "איזו שעה לרשום אחרי שינוי בלוח?",
    problem: "בלוח כתוב ״Dance: Tuesday at three.״ אחר כך מתקבלת הודעה ״New time for dance: Tuesday at five.״ מתי מתחיל החוג?",
    steps: [
      "בודקים שהמילה ״dance״ מופיעה בשני המקומות. שתי ההודעות עוסקות באותו חוג.",
      "הצירוף ״New time״ מסמן שהשעה בהודעה המאוחרת מחליפה את השעה הקודמת.",
      "היום נשאר שלישי. מחליפים את השעה שלוש בחמש ורושמים ״Tuesday at five״.",
    ],
    check: "״Art: Sunday at two. Music: Sunday at four. Update: Art starts at three.״ באיזו שעה מתחיל חוג האמנות כעת? כתבו את המספר במילה באנגלית.",
    answer: "three",
    reason: "העדכון מזכיר את ״Art״ ומשנה את השעה משתיים לשלוש. השעה ארבע שייכת לחוג המוזיקה.",
    companion: { slug: "english-workshop-contrast", label: "זיהוי ניגוד בעזרת מילת קישור" },
  },
  "english-workshop-evidence": {
    title: "אילו מילים מראות שהדלת פתוחה?",
    problem: "קראו ״The shop is closed. The door is open. A cat is inside.״ מצאו משפט שמוכיח שהדלת פתוחה.",
    steps: [
      "השאלה עוסקת בדלת. מחפשים את המילה ״door״ ומסמנים את המשפט שלה.",
      "בודקים מה כתוב על הדלת. המילה ״open״ אומרת שהיא פתוחה. המילה ״closed״ במשפט הראשון מתארת את החנות.",
      "מעתיקים את המשפט ״The door is open.״ הוא כולל גם את החפץ וגם את מצבו. מיקום החתול לבדו אינו מוכיח דבר על הדלת.",
    ],
    check: "״It is cold. The grass is wet. The path is dry.״ העתיקו משפט שלם שמוכיח שהדשא רטוב.",
    answer: "The grass is wet.",
    reason: "במשפט שבחרנו מופיעות גם ״grass״ וגם ״wet״. השביל יבש, ומכך שקר אי אפשר להסיק שהדשא רטוב.",
    companion: { slug: "english-workshop-place", label: "קריאת רמזים על מיקום חפצים בשורה" },
  },
};
