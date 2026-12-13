import { normalizeSearch } from "./search";
import verifiedTermDates from "./institution-calendars.json";

type Period = [title: string, start: string, end: string];
type Calendar = {
  slug: string;
  title: string;
  scope: string;
  note: string;
  year?: string;
  adjacentYear?: string;
  source: string;
  /** ISO date on which the official source was last read, when it differs from the collection default. */
  checked?: string;
  also?: { label: string; url: string };
  dates: Period[];
};
const daycare =
  "https://meyda.education.gov.il/files/PortalBaaluyot/POB/daycare/vacations-2627/";
export const calendars: Calendar[] = [
  ...verifiedTermDates.map((calendar) => ({ ...calendar, dates: calendar.dates.map(([title, start, end]): Period => [title, start, end]) })),
  {
    slug: "tau-5787",
    title: "שנת הלימודים באוניברסיטת תל אביב · תשפ״ז",
    scope:
      "תכנון שבועות הלימוד והבחינות בקמפוס, כולל יום ההשלמה לשיעורי יום שלישי ויום ההיערכות שאחריו.",
    note: "ביום שני 18 בינואר מתקיימת מערכת יום שלישי. 19 בינואר הוא יום הכנה, ותקופת הבחינות מתחילה למחרת. אחרי פסח חוזרים ללימודים ביום ראשון 2 במאי. לרפואה ולחלק מהתוכניות בניהול עשוי להיות לוח נפרד.",
    source: "https://www.tau.ac.il/calendar?tab=1",
    dates: [
      ["הוראה בסמסטר א׳", "2026-10-18", "2027-01-18"],
      ["חנוכה לסטודנטים", "2026-12-06", "2026-12-06"],
      ["יום היערכות לבחינות", "2027-01-19", "2027-01-19"],
      ["בחינות סמסטר א׳", "2027-01-20", "2027-03-08"],
      ["הוראה בסמסטר ב׳", "2027-03-09", "2027-06-27"],
      ["הפסקת הלימודים בפסח", "2027-04-18", "2027-04-30"],
      ["פתיחת בחינות סמסטר ב׳", "2027-06-29", "2027-06-29"],
      ["פתיחת סמסטר הקיץ", "2027-07-20", "2027-07-20"],
    ],
  },
  {
    slug: "tau-5788",
    title: "לוח תשפ״ח באוניברסיטת תל אביב · 2027–2028",
    year: "תשפ״ח",
    scope:
      "מועדי תשפ״ח שכבר פורסמו עבור המתכננים לימודים, לרבות תקופת ההיערכות השונה לתלמידי שנה ב׳ והסמסטר בקיץ.",
    note: "מ־31 בינואר ועד 3 בפברואר מתקיימים קורסים לפי מערכת שנה ב׳ בתואר הראשון, בעוד לשאר הסטודנטים אלו ימי היערכות. בפסח יש הבדל בין הפסקת ההוראה לבין סגירת האוניברסיטה, שנקבעה ל־10 עד 17 באפריל. בדקו את הלוח שוב לפני הזמנת נסיעה.",
    source: "https://www.tau.ac.il/calendar?tab=2",
    dates: [
      ["סמסטר א׳", "2027-10-31", "2028-02-04"],
      ["שבוע ההוראה וההיערכות המיוחד", "2028-01-31", "2028-02-03"],
      ["תקופת בחינות סמסטר א׳", "2028-02-06", "2028-03-19"],
      ["סמסטר ב׳", "2028-03-20", "2028-07-07"],
      ["הפסקת הלימודים בפסח", "2028-04-05", "2028-04-18"],
      ["היום הראשון לבחינות סמסטר ב׳", "2028-07-09", "2028-07-09"],
      ["סמסטר קיץ", "2028-07-27", "2028-09-15"],
    ],
  },
  {
    slug: "bar-ilan-5787",
    title: "לוח שנת הלימודים בבר־אילן · תשפ״ז",
    scope: "מועדי הוראה, בחינות וחופשות מהלוח האוניברסיטאי.",
    note: "בתכנון הסמסטר הבחינו בין תקופת הבחינות הכללית למועד שנקבע לקורס. לסמסטר הקיץ ולתוכניות מובנות עשויים להיות מועדים משלהם.",
    source:
      "https://www.biu.ac.il/en/academic-year?title=%D7%AA%D7%A9%D7%A4%22%D7%96+2026-2027",
    dates: [
      ["סמסטר א׳", "2026-10-11", "2027-01-17"],
      ["חופשת חנוכה", "2026-12-04", "2026-12-07"],
      ["בחינות סמסטר א׳", "2027-01-18", "2027-02-28"],
      ["סמסטר ב׳", "2027-03-01", "2027-06-25"],
      ["חופשת פסח", "2027-04-18", "2027-04-30"],
      ["תקופת בחינות סמסטר ב׳", "2027-06-27", "2027-08-31"],
    ],
  },
  {
    slug: "technion-graduate-5787",
    title: "מועדי תארים מתקדמים בטכניון · תשפ״ז",
    scope: "רישום לקורסים וחלונות הבחינות בלוח בית הספר לתארים מתקדמים.",
    note: "חלון הרישום לקורסים מסתיים ביום פתיחת סמסטר האביב. בדקו בנפרד גם את חלון השינויים ואת תאריך הבחינה בקורס המסוים.",
    source: "https://graduate.technion.ac.il/en/important-dates/",
    dates: [
      ["מועד א׳ של סמסטר החורף", "2027-02-01", "2027-02-25"],
      ["רישום לקורסי אביב", "2027-01-26", "2027-03-24"],
      ["הוראה בסמסטר אביב", "2027-03-24", "2027-07-22"],
      ["בחינות אביב · מועד א׳", "2027-07-26", "2027-08-20"],
      ["בחינות אביב · מועד ב׳", "2027-08-24", "2027-09-09"],
    ],
  },
  {
    slug: "druze-daycare-5787",
    title: "מעונות יום בחברה הדרוזית · חופשות תשפ״ז",
    scope: "מועדים נבחרים מלוח מעונות היום של האגף לחינוך הגיל הרך.",
    note: "בחג הנביא שועייב מופיעים חמישה ימי חופשה. בתכנון שבוע הפעילות סביב יום הזיכרון שימו לב שהעבודה ביום זה מסתיימת בשעה 12:00.",
    source: daycare + "not-jewish.pdf#page=1",
    dates: [
      ["יום הנביא סבלאן", "2026-09-10", "2026-09-10"],
      ["חג הנביא אליהו", "2027-01-25", "2027-01-25"],
      ["חג הנביא שועייב", "2027-04-25", "2027-04-29"],
      ["יום העצמאות", "2027-05-12", "2027-05-12"],
    ],
  },
  {
    slug: "muslim-daycare-5787",
    title: "מעונות יום לפי לוח החגים המוסלמי · תשפ״ז",
    scope:
      "מועדים צפויים במעונות שבהם פועל לוח החגים המוסלמי, בכפוף להחלטת בית הדין השרעי.",
    note: "לפי הנחיות המעונות, ברמדאן יום הפעילות מתחיל בשעה הרגילה ומסתיים ב־14:00. במתכונת השעה הנוספת הסיום ב־15:00. סמוך לחג בדקו את התאריך שאושר עם המעון.",
    source: daycare + "not-jewish.pdf#page=2",
    dates: [
      ["לילת אלאיסרא ואל מיעראג׳ · צפוי", "2027-01-05", "2027-01-05"],
      ["עיד אלפיטר · צפוי", "2027-03-09", "2027-03-12"],
      ["עיד אלאדחא · צפוי", "2027-05-16", "2027-05-20"],
      ["ראש השנה ההיג׳רית · צפוי", "2027-06-05", "2027-06-05"],
    ],
  },
  {
    slug: "christian-daycare-5787",
    title: "מעונות יום לפי לוחות החגים הנוצריים · תשפ״ז",
    scope: "השוואת מועדים נבחרים לפי העדה שאליה משויך לוח המעון.",
    note: "בחרו את שורת העדה של המסגרת. במסמך המשרד מפורטים גם ערבי חג שבהם יום הפעילות מתקצר. לקבוצה הארמנית יש פירוט נפרד בחלק מהמועדים.",
    source: daycare + "not-jewish.pdf#page=3",
    dates: [
      ["חג המולד · קתולים, מרונים ופרוטסטנטים", "2026-12-25", "2026-12-26"],
      ["חג המולד · אורתודוכסים", "2027-01-07", "2027-01-08"],
      ["פסחא · קתולים, מרונים ופרוטסטנטים", "2027-03-26", "2027-03-29"],
      ["פסחא · אורתודוכסים וארמנים", "2027-04-30", "2027-05-03"],
    ],
  },
  {
    slug: "haredi-daycare-5787",
    title: "מעונות יום בחברה החרדית · חופשות תשפ״ז",
    scope: "ימי חופשה נבחרים במעונות לפי לוח משרד החינוך לחברה החרדית.",
    note: "פורים בירושלים ובשאר היישובים חל בימי חופשה נפרדים. לחנוכה מופיע יום אחד בלוח המעונות. בדקו עם המעון את יום החזרה בהתאם לימי הפתיחה המקומיים.",
    source: daycare + "haredi.pdf",
    dates: [
      ["חנוכה", "2026-12-06", "2026-12-06"],
      ["פורים מחוץ לירושלים", "2027-03-23", "2027-03-23"],
      ["שושן פורים בירושלים", "2027-03-24", "2027-03-24"],
      ["פסח", "2027-04-19", "2027-04-28"],
      ["שבועות", "2027-06-10", "2027-06-11"],
    ],
  },
];

export function validCalendarDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const instant = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 10) === value;
}

/** Dates published in these calendars include both the opening and closing day. */
export function findCalendarPeriods(collection: Calendar[], query: string, day: string, through = "") {
  const invalidDate = (Boolean(day) && !validCalendarDay(day)) ||
    (Boolean(through) && (!day || !validCalendarDay(through) || through < day));
  const results: { calendar: Calendar; periods: Period[] }[] = [];
  if (invalidDate) return { invalidDate, results };
  const words = normalizeSearch(query).split(" ").filter(Boolean);
  for (const calendar of collection) {
    const details = normalizeSearch([calendar.title, calendar.scope, calendar.year ?? "תשפ״ז"].join(" "));
    const otherWords = words.filter(word => !details.includes(word));
    const periods = day || otherWords.length ? calendar.dates.filter(([name, start, end]) => {
      const title = normalizeSearch(name);
      return (!day || (start <= (through || day) && day <= end)) && otherWords.every(word => title.includes(word));
    }) : [];
    if (periods.length || (!day && !otherWords.length)) results.push({ calendar, periods });
  }
  return { invalidDate, results };
}

export function calendarPeriodDays(start: string, end: string) {
  return (Date.parse(end + "T00:00:00Z") - Date.parse(start + "T00:00:00Z")) / 86_400_000 + 1;
}

// Calendar dates are inclusive ISO days. Source tables can list simultaneous
// deadlines and overlapping periods in a non-chronological order.
export function calendarOutlook(dates: Period[], day: string) {
  const active: number[] = [];
  let nextStart: string | undefined;
  let previousChange: string | undefined;
  let nextChange: string | undefined;
  dates.forEach(([, start, end], index) => {
    if (start <= day && day <= end) active.push(index);
    if (start > day && (!nextStart || start < nextStart)) nextStart = start;
    // The closing date is inclusive. The active set changes on the following UTC day.
    const followingDay = new Date(end + "T00:00:00Z");
    followingDay.setUTCDate(followingDay.getUTCDate() + 1);
    for (const boundary of [start, followingDay.toISOString().slice(0, 10)]) {
      if (boundary < day && (!previousChange || boundary > previousChange)) previousChange = boundary;
      if (boundary > day && (!nextChange || boundary < nextChange)) nextChange = boundary;
    }
  });
  const next = dates.flatMap(([, start], index) => start === nextStart ? [index] : []);
  return { active, next, nextStart, nextChange, previousChange };
}

function adjacentDay(iso: string, offset: -1 | 1) {
  return new Date(Date.parse(iso + "T00:00:00Z") + offset * 86_400_000).toISOString().slice(0, 10);
}

// Clip to the requested interval, keeping the original index for table links.
// Count the union in calendar days without expanding it into individual dates.
export function calendarWindow(dates: Period[], from: unknown, through: unknown) {
  if (!validCalendarDay(from) || !validCalendarDay(through) || from > through) return null;
  const periods = dates.flatMap(([, start, end], index) =>
    end < from || start > through ? [] : [{
      index, start: start < from ? from : start, end: end > through ? through : end,
    }],
  ).sort((a,b) => a.start.localeCompare(b.start) || a.index-b.index);
  // Cursor is the first day not yet accounted for. A nested event must
  // never move it backwards, and adjacent periods leave no gap.
  const gaps: { start: string; end: string }[] = [];
  let cursor: string | null = from;
  for (const { start, end } of periods) {
    if (cursor === null) break;
    if (end < cursor) continue;
    if (start > cursor) gaps.push({ start: cursor, end: adjacentDay(start, -1) });
    cursor = end === through ? null : adjacentDay(end, 1);
  }
  if (cursor !== null) gaps.push({ start: cursor, end: through });
  const days = calendarPeriodDays(from, through);
  const unlisted = gaps.reduce((sum, gap) => sum + calendarPeriodDays(gap.start, gap.end), 0);
  return { from, through, periods, gaps, covered: days - unlisted, days };
}
