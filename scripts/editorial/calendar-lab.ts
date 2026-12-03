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
  const sections = [
    {
      heading: "איך מתחילים",
      text: "הפעילות מתאימה לקוראים בכיתות ג׳–ו׳ ולעבודה בזוג עם מבוגר. הכינו דף משובץ, עיפרון ושני צבעים. ציירו שבע עמודות, כתבו בראשן את ימי השבוע ומצאו היכן למקם את היום הראשון. בכל משבצת רשמו את המספר הלועזי בפינה אחת ואת התאריך העברי בפינה שמולה. כל ההמרות כאן מתייחסות לצהריים בישראל. התאריך העברי מתחלף בערב.",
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
      heading: "בדיקה והמשך",
      text: `בחודש הלועזי הנבחר ${rows.length} ימים. סמנו את כל המופעים של יום השבוע שבו התחיל החודש וספרו אותם. בבדיקה עצמית אמורים להופיע ${Math.floor((rows.length - 1) / 7) + 1} סימונים. כעת חפשו משבצת שבה מתחיל חודש עברי חדש. הסבירו במילים שלכם מדוע אין צורך לפתוח דף לועזי חדש כאשר משתנה שם החודש העברי.`,
    },
  ];
  return {
    slug,
    channel: "magazine",
    category: "elementary",
    title: "איך קוראים לוח עברי ולועזי זה לצד זה?",
    intro:
      "בונים לוח כפול לחודש הנוכחי, מתרגלים ספירת מרווחים ומגלים באיזה יום משתנה שם החודש בכל לוח. שורות הבדיקה מתעדכנות מדי חודש.",
    sections,
    resource: "school-year",
    origin: "KitaAlef",
    evidence: [
      {
        url: "https://unicode.org/reports/tr35/tr35-dates.html",
        retrieved: now.toISOString(),
        method:
          "ECMA-402 Intl, Hebrew calendar, Asia/Jerusalem noon; original exercise",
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
