import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";

const slug = "read-two-calendars";
const day = 86400000;
export function monthLab(now: Date) {
  const local = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const [y, m] = local.split("-").map(Number);
  const start = Date.UTC(y, m - 1, 1, 12),
    end = Date.UTC(y, m, 1, 12);
  const hebrew = new Intl.DateTimeFormat("he-IL-u-ca-hebrew", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jerusalem",
  });
  const gregorian = new Intl.DateTimeFormat("he-IL", {
    day: "numeric",
    month: "long",
    timeZone: "Asia/Jerusalem",
  });
  const weekday = new Intl.DateTimeFormat("he-IL", {
    weekday: "long",
    timeZone: "Asia/Jerusalem",
  });
  const rows = Array.from(
    { length: (end - start) / day },
    (_, i) => start + i * day,
  );
  if (
    rows.length < 28 ||
    rows.length > 31 ||
    new Set(rows.map((t) => hebrew.format(t))).size !== rows.length
  )
    throw Error("Calendar identity check failed");
  const first = rows[0],
    second = rows[7];
  const hebrewDay = new Intl.DateTimeFormat("en-u-ca-hebrew", {
    day: "numeric",
    timeZone: "Asia/Jerusalem",
  });
  const firstDays = rows.filter(date => hebrewDay.format(date) === "1");
  const firstDayAnswer = firstDays.length
    ? "בבדיקה מצאנו את תחילת החודש העברי בתאריכים האלה: " +
      firstDays.map(date => gregorian.format(date) + " (" + hebrew.format(date) + ")").join(" וגם ") + "."
    : "הפעם אין בטבלה אפילו יום אחד שהוא הראשון בחודש עברי. כל ימי החודש הלועזי נכנסו בין שתי התחלות של חודשים עבריים.";
  const sections = [
    {
      heading: "איך מתחילים",
      text: "הפעילות מתאימה לקוראים בכיתות ג׳–ו׳ ולעבודה בזוג עם מבוגר. הכינו דף משובץ, עיפרון ושני צבעים. ציירו שבע עמודות, כתבו בראשן את ימי השבוע ומצאו היכן למקם את היום הראשון. בכל משבצת רשמו את המספר הלועזי בפינה אחת ואת התאריך העברי בפינה שמולה. כל ההמרות כאן מתייחסות לשעות היום בישראל. התאריך העברי מתחלף בערב.",
    },
    {
      heading: "דוגמה",
      text: `החודש מתחיל ב${weekday.format(first)}, ${gregorian.format(first)}, שהוא ${hebrew.format(first)}. דלגו בדיוק שבע משבצות קדימה. הגעתם ל${gregorian.format(second)}, ${hebrew.format(second)}. שתי המשבצות יופיעו באותה עמודה. אם הגעתם יום אחד קודם, בדקו אם ספרתם גם את יום המוצא כצעד ראשון.`,
    },
    ...Array.from({ length: Math.ceil(rows.length / 7) }, (_, i) => ({
      heading: `שורות עזר · ימים ${i * 7 + 1}–${Math.min(i * 7 + 7, rows.length)}`,
      text: rows
        .slice(i * 7, i * 7 + 7)
        .map((t) => gregorian.format(t) + " — " + hebrew.format(t))
        .join(" · "),
    })),
    {
      heading: "בלשי ראש החודש: תשובה יכולה להיות גם אפס",
      text: "כסו לרגע את שמות ימי השבוע. עברו על כל התאריכים העבריים וסמנו רק משבצות שמספר היום העברי בהן הוא אחד. אל תסמנו אוטומטית את המשבצת הראשונה בדף הלועזי. אם לא מצאתם אף משבצת מתאימה, כתבו אפס. אם מצאתם יותר מאחת, רשמו את כולן. אחר כך בדקו את עצמכם. " + firstDayAnswer,
    },
    {
      heading: "אותו ערב, שתי שורות ביומן",
      text: "על לוח המודעות של הכיתה נכתבה פעילות דמיונית: סידור ספרים בשעות הבוקר וקריאה משותפת אחרי צאת הכוכבים של אותו יום לועזי. תלמידה העתיקה לשתי הפעילויות את התאריך העברי המודפס במשבצת. בדקו איזו העתקה דורשת תיקון. לפעילות הבוקר מתאימה המשבצת עצמה. לקריאה המאוחרת כבר מתאים היום העברי הבא, אף שהשעון הלועזי עדיין לא עבר את חצות. כדי למצוא את שמו, עברו למשבצת הלועזית הבאה וקראו את הצד העברי שלה. בחרו לתרגול משבצת שאינה האחרונה בדף.",
    },
    {
      heading: "שני פתקים למפגש אחד",
      text: `הכינו פתק א ובו רק התאריך הלועזי ${gregorian.format(second)} ופתק ב ובו רק התאריך העברי ${hebrew.format(second)}. שני הפתקים מתארים מפגש דמיוני בשעות היום בחודש שבכותרת. תנו כל פתק לקורא אחר ובקשו ממנו לסמן משבצת בלי לראות את סימון חברו. אם שניהם הגיעו לאותו מקום, בקשו שיסבירו איך הגיעו אליו משני כיוונים. אם הסימונים סמוכים, בדקו האם אחד הקוראים ספר את משבצת המוצא פעמיים או הניח בטעות שהמפגש מתקיים בערב. כעת החליפו את אחד הפתקים בפתק של יום אחר ובדקו שהקוראים מזהים את הסתירה.`,
    },
    {
      heading: "בדיקה והמשך",
      text: `בחודש הלועזי הנבחר ${rows.length} ימים. סמנו את כל המופעים של יום השבוע שבו התחיל החודש וספרו אותם. בבדיקה עצמית אמורים להופיע ${Math.floor((rows.length - 1) / 7) + 1} סימונים. השוו את הסימונים לסימוני תחילת החודש העברי שאספתם קודם. האם התקדמות של שבוע תלויה בשם החודש או רק במספר הימים שעברו? הראו שתי משבצות שמבססות את ההסבר שלכם.`,
    },
  ];
  return {
    slug,
    channel: "magazine",
    category: "elementary",
    title: "איך קוראים לוח עברי ולועזי זה לצד זה?",
    intro:
      "בונים לוח כפול לחודש הנוכחי, מתרגלים ספירת מרווחים ובודקים אם ומתי מתחיל חודש עברי חדש בתוך הדף הלועזי. שורות הבדיקה מתעדכנות מדי חודש.",
    sections,
    resource: "school-year",
    origin: "KitaAlef",
    evidence: [
      {
        url: "https://unicode.org/reports/tr35/tr35-dates.html",
        retrieved: now.toISOString(),
        method:
          "ECMA-402 Intl, Hebrew calendar, Asia/Jerusalem daylight, 12:00 UTC; original exercise",
      },
    ],
    version: createHash("sha256")
      .update(JSON.stringify(sections))
      .digest("hex")
      .slice(0, 16),
  };
}
export async function refreshCalendarLab(db: PrismaClient, now = new Date()) {
  if (process.env.KITA_GUIDE_QUEUE === "off") return;
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(648729)::text`;
    const paused = await tx.editorialSetting.findUnique({
      where: { key: "auto-publish" },
    });
    if (paused?.enabled === false) return;
    const draft = monthLab(now),
      prior = await tx.publication.findUnique({ where: { slug } });
    if (
      prior?.version === draft.version ||
      (prior && prior.status !== "PUBLISHED")
    )
      return;
    if (await tx.editorialRevision.count({ where: { slug } })) return;
    await tx.publication.upsert({
      where: { slug },
      create: { ...draft, status: "PUBLISHED", publishedAt: now },
      update: draft,
    });
    await tx.editorialOpportunity.upsert({
      where: { key: "KW0641" },
      create: {
        key: "KW0641",
        cluster: "calendars",
        query: "לוח שנה עברי לועזי",
        source: "Unicode CLDR via Intl",
        state: "MAPPED",
        reason: "Verified month conversion and weekday recurrence",
        canonical: "/magazine/" + slug,
        assessedAt: now,
      },
      update: {
        state: "MAPPED",
        reason: "Verified month conversion and weekday recurrence",
        canonical: "/magazine/" + slug,
        assessedAt: now,
      },
    });
    console.log("KitaMagazine refreshed calendar lab", draft.version);
    return slug;
  });
}
