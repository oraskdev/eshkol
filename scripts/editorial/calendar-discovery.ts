import { createHash, randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";

type Lesson = [
  slug: string,
  event: string,
  day: number,
  month: string,
  title: string,
  method: string,
  example: string,
  check: string,
];
const lessons: Lesson[] = [
  [
    "purim-leap-month",
    "Purim",
    14,
    "Adar",
    "איך מאתרים את פורים בשנה מעוברת?",
    "הכינו כרטיס לכל אחד משמות חודשי האביב המופיעים בלוח. חפשו אם כתוב אדר יחיד או אדר א׳ ואדר ב׳. בשנה מעוברת פורים שבתאריך י״ד באדר חל באדר ב׳.",
    "כתבו את שמות החודשים על ציר לפני שתצמידו מספרי ימים. השוו את המקום של אדר שלפני ניסן בשתי שנים, והסבירו מדוע כתיבת ״14 במרץ״ בלי לציין שנה אינה תחליף לתאריך עברי.",
    "בקשו מבן זוג לאתר את י״ד בחודש הנכון בלי להסתכל על תאריך היעד. השוו גם לשושן פורים ביום שאחריו. לוח החג כאן מתייחס לפורים בי״ד.",
  ],
  [
    "pesach-seven-days",
    "Pesach I",
    15,
    "Nisan",
    "שבעה ימים בפסח · ספירה שכוללת את יום ההתחלה",
    "ציירו רצועה ובה שבע משבצות ומספרו אותן מאחת לשבע. כתבו במשבצת הראשונה את ט״ו בניסן, והשלימו כל יום בהתקדמות אחת.",
    "בדקו שתי השערות על היום האחרון: ט״ו ועוד שש, או ט״ו ועוד שבע. עם הכתיבה מתברר שהמשבצת השביעית היא כ״א בניסן. במסע בין שבע תחנות עוברים שישה מרווחים.",
    "חזרו בכיוון ההפוך מכ״א לט״ו. כתבו באיזו דרך ספרתם ימי חג ובאיזו דרך ספרתם הפרש בין תאריכים. לוח זה מתייחס לשבעת ימי החג בישראל.",
  ],
  [
    "shavuot-two-systems",
    "Shavuot",
    6,
    "Sivan",
    "מתי שבועות מגיע בשני לוחות שונים?",
    "כתבו בשני טורים את חודש סיוון ואת החודש הלועזי המתאים בלוח השנה. סמנו את ו׳ בסיוון בצבע אחד ואת היום בחודש הלועזי בצבע שני.",
    "השוו עם לוח של שנה אחרת. שם החודש העברי ומספר היום הם נקודת העיגון, ולכן מחפשים תחילה את סיוון ורק אחר כך קוראים את התאריך המקביל בשורה.",
    "בקשו מחבר למצוא את ערב החג. אם הוא מצביע על ו׳ בסיוון בצהריים, חזרו להבחנה בין היום האזרחי של ערב החג לבין היום האזרחי שבו קוראים את תאריך החג בצהריים.",
  ],
  [
    "sukkot-weekday-cycle",
    "Sukkot I",
    15,
    "Tishri",
    "מסוכות עד שמיני עצרת · בדיקת מחזור השבוע",
    "ציירו שתי שורות של שבע משבצות. סמנו את ט״ו בתשרי בשורה הראשונה. המשיכו משבצת לכל יום והעבירו את היום השמיני לתחילת השורה הבאה.",
    "התאריכים ט״ו וכ״ב בתשרי רחוקים בשבעה ימים ולכן נמצאים באותו טור של ימות השבוע. הציבו לידם את שמות הימים מתוך לוח השנה ובדקו את התחזית.",
    "בדקו גם את כ״א בתשרי. הוא נמצא יום אחד לפני כ״ב, אף שהוא השביעי בסדרה שמתחילה בט״ו. הסבירו איזו שאלה דורשת לספור משבצות ואיזו דורשת לספור מעברים.",
  ],
  [
    "tishri-distance",
    "Yom Kippur",
    10,
    "Tishri",
    "מרחק בין תאריכים בתחילת תשרי",
    "הכינו רצועה מעשר משבצות המתחילה בא׳ בתשרי. סמנו את י׳ בתשרי וספרו רק את הגבולות בין משבצות סמוכות, ואז ספרו את המשבצות עצמן.",
    "מן היום הראשון ליום העשירי יש תשעה מעברים. יום אחד אחרי א׳ הוא ב׳, ולכן הוספה של עשרה ימים לא׳ הייתה מביאה לי״א.",
    "תנו לזוג אחר לחשב את המרחק מב׳ בתשרי עד י׳. השוו את שתי התוצאות ושמרו על אותה הגדרה של מרחק. המטרה כאן היא קריאת תאריך ומתמטיקה של לוחות.",
  ],
  [
    "eighth-day-label",
    "Shmini Atzeret",
    22,
    "Tishri",
    "איך קוראים שם סודר ותאריך בלוח?",
    "תנו לקבוצה שני פתקים: ״שמיני״ ו״כ״ב״. בקשו להסביר איך שני המספרים יכולים לתאר אותו יום כשאחד מציין מקום בסדרה והשני מקום בחודש.",
    "התחילו סדרה בט״ו בתשרי. הוסיפו לכל תאריך פתק נפרד עם המספר הסודר שלו. שמונה משבצות מסתיימות בכ״ב, אף שהמספר שמונה אינו מופיע בתאריך.",
    "שנו את יום ההתחלה של תרגיל דמיוני לט״ז. באיזה תאריך יהיה היום השמיני עכשיו? התוצאה כ״ג מאפשרת להפריד בין כלל החשבון לבין שמו הקבוע של החג.",
  ],
];
const dayMs = 86400000;
export function holidayCandidates(raw: unknown, now: Date, source: string) {
  const items = (raw as { items?: unknown[] })?.items;
  if (!Array.isArray(items)) throw Error("Missing Hebcal items");
  const data = items as { title?: string; category?: string; date?: string }[];
  const rows = [];
  for (const [
    slug,
    event,
    day,
    month,
    title,
    method,
    example,
    check,
  ] of lessons) {
    const item = data.find(
      (e) =>
        e.category === "holiday" &&
        e.title === event &&
        typeof e.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.date),
    );
    if (!item?.date) continue;
    const at = new Date(item.date + "T12:00:00Z");
    if (!Number.isFinite(+at) || +at < +now - dayMs || +at > +now + 370 * dayMs)
      continue;
    const parts = new Intl.DateTimeFormat("en-US-u-ca-hebrew", {
      day: "numeric",
      month: "long",
      timeZone: "Asia/Jerusalem",
    }).formatToParts(at);
    const expected = parts.find((p) => p.type === "month")?.value;
    if (
      Number(parts.find((p) => p.type === "day")?.value) !== day ||
      !(expected === month || (month === "Adar" && expected === "Adar II"))
    )
      continue;
    const date = new Intl.DateTimeFormat("he-IL", {
      dateStyle: "full",
      timeZone: "Asia/Jerusalem",
    }).format(at);
    const sections = [
      { heading: "איך מתחילים", text: method },
      { heading: "דוגמה", text: example },
      { heading: "בדיקה והמשך", text: check },
      {
        heading: "בדיקת התאריך בלוח הישראלי",
        text: `בדוגמה העדכנית היום האזרחי הוא ${date}. התאריך מתייחס לשעות היום בישראל. בערב עשוי כבר להתחיל התאריך העברי הבא. מועדי החופשות במוסד הלימודים מפורסמים בלוח נפרד.`,
      },
      {
        heading: "מקור נתוני הלוח",
        text: "נתוני התאריך מתוך Hebcal, ברישיון Creative Commons Attribution 4.0. ההמרה נבדקה גם באמצעות הלוח העברי של Unicode. הפעילות וההסברים נכתבו עבור KitaAlef.",
      },
    ];
    const version = createHash("sha256")
      .update(JSON.stringify([sections, item.date]))
      .digest("hex");
    rows.push({
      slug,
      channel: "magazine",
      category: "holidays",
      title,
      intro: "תרגיל קריאת לוח לכיתות ג׳–ו׳. " + method.split(".")[0] + ".",
      sections,
      resource: "school-year",
      origin: "KitaAlef",
      version,
      evidence: [
        {
          url: source,
          retrieved: now.toISOString(),
          sourceHash: createHash("sha256")
            .update(JSON.stringify([event, item.date]))
            .digest("hex"),
          eventDate: item.date,
        },
        {
          url: "https://www.hebcal.com/home/developer-apis",
          retrieved: now.toISOString(),
        },
        {
          url: "https://creativecommons.org/licenses/by/4.0/",
          retrieved: now.toISOString(),
        },
      ],
    });
  }
  return rows;
}
export async function replenishHolidays(db: PrismaClient, now = new Date()) {
  if (process.env.KITA_GUIDE_QUEUE === "off") return;
  const key = "hebcal-israel",
    year = now.getUTCFullYear(),
    api = (y: number) =>
      "https://www.hebcal.com/hebcal?v=1&cfg=json&year=" + y + "&maj=on&i=on";
  await db.newsSource.createMany({
    data: [
      {
        key,
        label: "Hebcal · לוח ישראל, CC BY 4.0",
        url: api(year),
        nextAt: now,
        state: "READY",
      },
    ],
    skipDuplicates: true,
  });
  const leaseId = randomUUID();
  const lease = await db.newsSource.updateMany({
    where: {
      key,
      nextAt: { lte: now },
      OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }],
    },
    data: { leaseId, leaseUntil: new Date(+now + 120000) },
  });
  if (!lease.count) return;
  try {
    const candidates: ReturnType<typeof holidayCandidates> = [];
    for (const y of [year, year + 1]) {
      const source = api(y),
        response = await fetch(source, {
          redirect: "error",
          signal: AbortSignal.timeout(15000),
          headers: {
            "User-Agent":
              "KitaAlef-Editorial (+https://kitaalef.com/news/editorial)",
          },
        });
      if (!response.ok) throw Error("Hebcal HTTP " + response.status);
      candidates.push(...holidayCandidates(await response.json(), now, source));
    }
    const seen = new Set<string>();
    await db.$transaction(async (tx) => {
      for (const row of candidates) {
        if (seen.has(row.slug)) continue;
        seen.add(row.slug);
        const id = key + "-" + row.slug;
        const prior = await tx.publication.findUnique({
          where: { slug: row.slug },
        });
        if (
          prior &&
          (!["PUBLISHED", "READY_FOR_SCHEDULE"].includes(prior.status) ||
            prior.version === row.version ||
            (await tx.editorialRevision.count({ where: { slug: row.slug } })))
        )
          continue;
        await tx.publication.upsert({
          where: { slug: row.slug },
          create: { ...row, status: "READY_FOR_SCHEDULE" },
          update: row,
        });
        await tx.editorialOpportunity.upsert({
          where: { key: id },
          create: {
            key: id,
            cluster: "holidays",
            query: row.title,
            state: prior?.status ?? "READY_FOR_SCHEDULE",
            canonical: "/magazine/" + row.slug,
            reason:
              "Licensed calendar fact cross-checked with ICU; original activity",
            source: row.evidence[0].url,
          },
          update: { assessedAt: now, source: row.evidence[0].url },
        });
      }
      await tx.newsSource.updateMany({
        where: { key, leaseId },
        data: {
          url: api(year),
          state: "HEALTHY",
          checkedAt: now,
          succeededAt: now,
          nextAt: new Date(+now + dayMs),
          detail: null,
          failures: 0,
          leaseId: null,
          leaseUntil: null,
        },
      });
    });
  } catch (e) {
    await db.newsSource.updateMany({
      where: { key, leaseId },
      data: {
        state: "RETRY",
        checkedAt: now,
        nextAt: new Date(+now + 6 * 3600000),
        detail:
          e instanceof Error ? e.message.slice(0, 100) : "Feed unavailable",
        failures: { increment: 1 },
        leaseId: null,
        leaseUntil: null,
      },
    });
  }
}
