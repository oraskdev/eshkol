/**
 * Seed / demo content shared by `prisma/seed.ts`, the production bootstrap
 * and the admin "demo tools" page. Everything here is idempotent.
 */
import type { PrismaClient } from "@prisma/client";
import { ACHIEVEMENTS } from "./achievements";
import { GAMES } from "./games/registry";
import { generateInviteCode } from "./invite";

export const PLACEHOLDER_CHILDREN = ["ילד/ה 1", "ילד/ה 2", "ילד/ה 3", "ילד/ה 4", "ילד/ה 5", "ילד/ה 6", "ילד/ה 7", "ילד/ה 8", "ילד/ה 9", "ילד/ה 10"];

export const DEFAULT_THEMES = [
  { key: "birthday", nameHe: "מצב יום הולדת", emoji: "🎂" },
  { key: "hanukkah", nameHe: "חנוכה", emoji: "🕎" },
  { key: "purim", nameHe: "פורים", emoji: "🎭" },
  { key: "passover", nameHe: "פסח", emoji: "🍷" },
  { key: "weekend", nameHe: "סוף שבוע / חופשה", emoji: "🏖️" },
];

/** Keeps the Game + Achievement tables in sync with the code registries. */
export async function syncCatalog(prisma: PrismaClient) {
  for (const [i, g] of GAMES.entries()) {
    await prisma.game.upsert({
      where: { slug: g.slug },
      update: { titleHe: g.titleHe, emoji: g.emoji, zone: g.zone, isPlayable: g.playable, sortOrder: i },
      create: { slug: g.slug, titleHe: g.titleHe, emoji: g.emoji, zone: g.zone, isPlayable: g.playable, sortOrder: i },
    });
  }
  for (const [i, a] of ACHIEVEMENTS.entries()) {
    const data = { titleHe: a.titleHe, descriptionHe: a.descriptionHe, emoji: a.emoji, category: a.category, isCertificate: !!a.isCertificate, isManual: !!a.isManual, sortOrder: i };
    await prisma.achievement.upsert({ where: { key: a.key }, update: data, create: { key: a.key, ...data } });
  }
}

export async function ensureThemes(prisma: PrismaClient, classRoomId: string) {
  for (const t of DEFAULT_THEMES) {
    await prisma.themeSetting.upsert({ where: { classRoomId_key: { classRoomId, key: t.key } }, update: {}, create: { classRoomId, ...t } });
  }
}

/** Adds roster rows (+ invite codes). Returns how many were created. */
export async function addChildren(prisma: PrismaClient, classRoomId: string, rows: { firstName: string; lastName?: string | null }[], isPlaceholder = false) {
  const last = await prisma.childProfile.aggregate({ where: { classRoomId }, _max: { seatIndex: true } });
  let seat = (last._max.seatIndex ?? -1) + 1;
  const created = [];
  for (const r of rows) {
    const firstName = r.firstName.trim().slice(0, 40);
    if (!firstName) continue;
    const child = await prisma.childProfile.create({
      data: { classRoomId, firstName, lastName: r.lastName?.trim().slice(0, 40) || null, seatIndex: seat++, isPlaceholder, invite: { create: { code: await uniqueCode(prisma) } } },
    });
    created.push(child);
  }
  return created;
}

export async function uniqueCode(prisma: PrismaClient): Promise<string> {
  for (;;) {
    const code = generateInviteCode();
    if (!(await prisma.inviteCode.findUnique({ where: { code } }))) return code;
  }
}

/**
 * Parses pasted roster text. One child per line; accepts
 * "first", "first last", "last, first" and CSV/TSV with 2 columns
 * (last name, first name — the order used by Israeli class lists).
 */
export function parseRoster(text: string): { firstName: string; lastName: string | null }[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const cols = line.split(/[,\t;]/).map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 2) return { lastName: cols[0], firstName: cols.slice(1).join(" ") };
      return { firstName: line, lastName: null };
    })
    .filter((r) => r.firstName.length > 0 && r.firstName.length <= 40);
}

export function sampleStories(names: { teacher: string; hero: string; className: string }) {
  const { teacher, hero, className } = names;
  return [
    {
      title: `${hero} והמסע לחלל`, summary: "טיל צבעוני, כוכב חדש וחברים מכל הכיתה.", type: "STORY" as const, coverEmoji: "🚀", coverTheme: "space",
      content: `בוקר אחד מצא ${hero} בחצר בית הספר טיל קטן וצבעוני. על הטיל היה כתוב: "לכיתה ${className} – לטוס רק ביחד!"\n\n${hero} רץ לכיתה וקרא: "חברים, בואו לראות!" כל הילדים יצאו לחצר, וגם המורה ${teacher} באה איתם.\n\n"כדי לטוס," אמרה המורה ${teacher} בחיוך, "צריך לספור יחד לאחור." וכולם ספרו: חמש, ארבע, שלוש, שתיים, אחת… הטיל המריא!\n\nבחלל הם פגשו כוכב קטן שלא ידע לזרוח. "אני מתבייש," לחש הכוכב. ${hero} אמר לו: "גם אנחנו מתביישים לפעמים. ננסה יחד?"\n\nכל הכיתה מחאה כפיים, והכוכב זרח באור גדול וחם. מאז, בכל לילה, אפשר לראות בשמיים כוכב אחד שמנצנץ במיוחד – הכוכב של כיתה ${className}.`,
    },
    {
      title: `המורה ${teacher} והאוצר האבוד`, summary: "מפה ישנה מובילה את הכיתה לאוצר מפתיע.", type: "STORY" as const, coverEmoji: "🗝️", coverTheme: "treasure",
      content: `ביום ראשון מצאה המורה ${teacher} מפה ישנה בתוך ספר בספרייה. "ילדים," היא אמרה, "נראה לי שיש אוצר בבית הספר שלנו!"\n\nהמפה הראתה שלושה רמזים. הרמז הראשון היה ליד עץ הלימון: "ספרו את הצעדים עד הספסל." הילדים ספרו יחד: עשרה צעדים בדיוק.\n\nהרמז השני חיכה מתחת לספסל: "מי שעוזר לחבר – מתקרב לאוצר." אז כל ילד עזר לחבר: אחד קשר שרוך, אחת הרימה עיפרון שנפל.\n\nהרמז השלישי הוביל אותם חזרה… לכיתה! על השולחן חיכתה תיבה. בתוכה לא היו מטבעות, אלא אשכול ענבים גדול ומתוק ופתק: "האוצר האמיתי הוא הכיתה שלכם."\n\nכולם אכלו ענבים וצחקו. ${hero} אמר: "זה האוצר הכי טעים בעולם!"`,
    },
    {
      title: `כיתה ${className} בארץ הדינוזאורים`, summary: "דינוזאור קטן צריך עזרה בחשבון.", type: "STORY" as const, coverEmoji: "🦖", coverTheme: "dino",
      content: `בטיול השנתי הגיעה כיתה ${className} לגן גדול וירוק. פתאום שמעו קול דק: "מישהו יכול לעזור לי?"\n\nמאחורי שיח עמד דינוזאור קטן וירוק בשם דינו. "יש לי חמש ביצים," הוא אמר, "ואמא ביקשה שאביא עוד שלוש. כמה יהיו לי?"\n\nהילדים חשבו וחשבו. ${hero} הציע: "בואו נספור באצבעות!" חמש… ועוד שלוש… "שמונה!" קראו כולם יחד.\n\nדינו קפץ משמחה, והאדמה רעדה קצת. המורה ${teacher} צחקה: "כל הכבוד, ילדים. כשחושבים יחד – פותרים הכול."\n\nלפני שנפרדו, נתן דינו לכל ילד עלה ירוק למזכרת. ואם תסתכלו טוב בילקוט, אולי תמצאו אחד גם אצלכם.`,
    },
    {
      title: "הפתעת יום ההולדת", summary: "כל הכיתה מכינה הפתעה סודית.", type: "CELEBRATION" as const, coverEmoji: "🎂", coverTheme: "party",
      content: `"ששש…" לחשה המורה ${teacher}. "היום יש יום הולדת למישהו מהכיתה, ואנחנו מכינים הפתעה!"\n\nכל ילד קיבל תפקיד. אחד ניפח בלונים, אחת ציירה ברכה, ושניים קישטו את הלוח בלבבות.\n\nכשילד יום ההולדת נכנס לכיתה, כולם קראו יחד: "מזל טוב!" והוא חייך חיוך ענק.\n\n"מה הכי משמח ביום הולדת?" שאלה המורה. הילדים ענו: "שכולם חוגגים ביחד!"\n\nובכיתה ${className}, כל ילד וילדה מקבלים יום אחד בשנה שבו כולם שרים רק בשבילם.`,
    },
    {
      title: "לילה טוב, אשכול", summary: "סיפור רגוע לפני השינה.", type: "BEDTIME" as const, coverEmoji: "🌙", coverTheme: "night",
      content: `כשהשמש יורדת, גם בית הספר הולך לישון. הלוח נח, הכיסאות שקטים, והעפרונות חולמים על ציורים חדשים.\n\nבחצר, על הגפן, תלוי אשכול ענבים. כל ענב הוא ילד אחד מהכיתה. הם צמודים זה לזה, ולכן אף אחד לא לבד.\n\nהרוח שרה להם שיר שקט: "לילה טוב, לילה טוב, מחר יום חדש וטוב."\n\nעכשיו גם אתם יכולים לעצום עיניים, לנשום לאט, ולחשוב על דבר אחד נעים שקרה היום.\n\nלילה טוב, חברים. ניפגש מחר בהרפתקה חדשה.`,
    },
    {
      title: `מסר מהמורה ${teacher}`, summary: "כמה מילים חמות לכיתה.", type: "TEACHER_MESSAGE" as const, coverEmoji: "💌", coverTheme: "class",
      content: `ילדים יקרים שלי,\n\nאני כל כך שמחה להיות המורה שלכם. כל אחד ואחת מכם מיוחדים, וכל אחד לומד בקצב שלו.\n\nבעולם שלנו כאן תמצאו משחקים, סיפורים ומשימות. אין מנצחים ואין מפסידים – יש רק ילדים סקרנים שמנסים, טועים, ומנסים שוב.\n\nתזכרו: מילה טובה לחבר שווה יותר מכל הכוכבים.\n\nבאהבה,\nהמורה ${teacher}`,
    },
  ];
}

export async function addSampleContent(prisma: PrismaClient, classRoomId: string, names: { teacher: string; hero: string; className: string }) {
  if ((await prisma.story.count({ where: { classRoomId } })) === 0) {
    for (const s of sampleStories(names)) {
      await prisma.story.create({ data: { ...s, classRoomId, status: "PUBLISHED", publishedAt: new Date() } });
    }
  }
  if ((await prisma.mission.count({ where: { classRoomId } })) === 0) {
    await prisma.mission.createMany({
      data: [
        { classRoomId, title: "מתרגלים את האות א׳", description: "משחקים ב״תופסים אותיות״ ותופסים כמה שיותר אותיות נכונות.", emoji: "🔤", type: "GAME", gameSlug: "letter-catcher", rewardStars: 2, rewardCoins: 10 },
        { classRoomId, title: "מביאים פריט כחול", description: "מחר מביאים לכיתה משהו קטן בצבע כחול ומספרים עליו.", emoji: "💙", type: "REAL_WORLD", rewardStars: 1, rewardCoins: 5 },
        { classRoomId, title: "סיפור לפני השינה", description: "קוראים סיפור אחד מהספרייה יחד עם אמא או אבא.", emoji: "📖", type: "STORY", rewardStars: 2, rewardCoins: 10 },
        { classRoomId, title: "מילה טובה לחבר", description: "אומרים היום מילה טובה לחבר או חברה מהכיתה.", emoji: "🤝", type: "GENERAL", rewardStars: 2, rewardCoins: 10 },
      ],
    });
  }
  if ((await prisma.announcement.count({ where: { classRoomId } })) === 0) {
    await prisma.announcement.createMany({
      data: [
        { classRoomId, title: `ברוכים הבאים לעולם של ${names.className}!`, body: "כאן משחקים, קוראים, מטפלים בחיית המחמד ואוספים כוכבים. שיהיה בכיף!", emoji: "🎉", audience: "ALL", pinned: true },
        { classRoomId, title: `כל הכבוד כיתה ${names.className}!`, body: "ראיתי כמה יפה אתם עוזרים זה לזה. אני גאה בכם!", emoji: "🌟", audience: "CHILDREN" },
        { classRoomId, title: "הורים יקרים", body: "מומלץ להתקין את האפליקציה במסך הבית ולשבת עם הילדים בפעם הראשונה. זמן מסך מומלץ: עד 20 דקות ביום.", emoji: "👨‍👩‍👧", audience: "PARENTS" },
      ],
    });
  }
}
