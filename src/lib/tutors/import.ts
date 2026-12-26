import "server-only";
import { prisma } from "@/lib/db";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { isValidEmail } from "@/lib/inbox";
import { checkAd, type AdError } from "./ad";
import { adJson, CONSENT_VERSION, optOutFingerprint } from "./ads";
import { boardOpen } from "./board";
import { mailLocale, sendTutorMail } from "./mail";
import { findPlaces, findSubjects, gradesFromList, langsFromList, normalize, priceFromCell, scriptOf } from "./parse";
import { LIMITS, type TutorAdData } from "./options";

/**
 * Import of tutors who gave the owner written consent. The file is read from the admin
 * form, used once and never stored or logged; only valid rows become ads.
 */
export const MAX_ROWS = 500;

/** CSV or tab-separated text, with quoted cells and any of the delimiters Excel writes. */
export function readTable(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const head = src.slice(0, src.indexOf("\n") < 0 ? undefined : src.indexOf("\n")).replace(/"[^"]*"/g, "");
  const delimiter = ["\t", ",", ";"].reduce((a, b) => (head.split(b).length > head.split(a).length ? b : a));
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((v) => v.trim())).filter((r) => r.some(Boolean));
}

const COLUMNS = {
  email: /מייל|e-?mail/i,
  subjects: /תחומ|מקצוע|subject/i,
  grades: /כית|גילא|grade/i,
  city: /עיר|יישוב|ישוב|city/i,
  places: /איפה|היכן|מיקום|זום|place/i,
  langs: /שפ(?:ה|ות)|language/i,
  price: /מחיר|עלות|price/i,
  description: /תיאור|טקסט|description/i,
  adult: /18|adult/i,
  method: /איך|אופן|method/i,
  date: /תאריך|date/i,
  consent: /איש(?:ר|ור)|הסכמ|consent/i,
  name: /שם|name/i,
} as const;
type Column = keyof typeof COLUMNS;
const COLUMN_HE: Record<Column, string> = {
  name: "שם לתצוגה", email: "אימייל", subjects: "תחומים", grades: "כיתות", city: "עיר", places: "איפה מלמדים", langs: "שפות הוראה",
  price: "מחיר לשעה", description: "תיאור", adult: "גיל 18 ומעלה", consent: "אישור פרסום", date: "תאריך האישור", method: "איך ניתן האישור",
};
const AD_ERROR_HE: Record<AdError, string> = {
  name: "שם לתצוגה חסר או ארוך מדי", subjects: "לא זוהה תחום מהרשימה", grades: "לא זוהו כיתות", city: "חסרה עיר (חובה כשלא מלמדים רק בזום)",
  places: "לא זוהה איפה מלמדים", langs: "לא זוהתה שפת הוראה", priceMin: "המחיר אינו ברור", priceMax: "המחיר אינו ברור",
  description: `התיאור צריך להיות באורך ${LIMITS.description[0]}–${LIMITS.description[1]} תווים`, contact: "יש קישור, אימייל או טלפון בשם או בתיאור",
};
const yes = (v: string) => /^(?:כן|v|✓|✔|yes|true|1|x|מאשר(?:\/ת|ת)?)$/i.test(v.trim());
/** ISO or day-first dates; undefined for anything else, a future date or one before the site existed. */
export function consentDate(v: string, now = new Date()): Date | undefined {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v), day = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})$/.exec(v);
  const [y, m, d] = iso ? [+iso[1], +iso[2], +iso[3]] : day ? [day[3].length === 2 ? 2000 + +day[3] : +day[3], +day[2], +day[1]] : [0, 0, 0];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (!y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return;
  // One day of slack for the time zone.
  return date.getTime() <= now.getTime() + 864e5 && y >= 2025 ? date : undefined;
}

export type ImportRow = { line: number; name: string; ad?: TutorAdData; email?: string; consentAt?: Date; method?: string; problems: string[]; known?: string; foreign?: boolean };
export function readImport(text: string, now = new Date()): { rows: ImportRow[]; error?: string } {
  const [head, ...body] = readTable(text);
  if (!head) return { rows: [], error: "הקובץ ריק." };
  const at = {} as Record<Column, number>;
  const taken = new Set<number>();
  for (const key of Object.keys(COLUMNS) as Column[]) {
    at[key] = head.findIndex((h, i) => !taken.has(i) && COLUMNS[key].test(h));
    if (at[key] >= 0) taken.add(at[key]);
  }
  const missing = (Object.keys(COLUMNS) as Column[]).filter((k) => at[k] < 0);
  if (missing.length) return { rows: [], error: "חסרות עמודות: " + missing.map((k) => COLUMN_HE[k]).join(", ") + "." };
  if (body.length > MAX_ROWS) return { rows: [], error: `אפשר לייבא עד ${MAX_ROWS} שורות בבת אחת.` };
  const seen = new Set<string>();
  const rows = body.map((cells, i): ImportRow => {
    const get = (k: Column) => cells[at[k]] ?? "";
    const problems: string[] = [];
    const email = get("email").toLowerCase(), price = priceFromCell(get("price"));
    if (!isValidEmail(email)) problems.push("אימייל חסר או לא תקין");
    else if (seen.has(email)) problems.push("אותו אימייל מופיע פעמיים בקובץ");
    seen.add(email);
    if (!yes(get("adult"))) problems.push("אין אישור גיל 18 ומעלה");
    if (!yes(get("consent"))) problems.push("אין אישור פרסום");
    const consentAt = consentDate(get("date"), now), method = normalize(get("method")).trim().slice(0, 60);
    if (!consentAt) problems.push("תאריך האישור חסר או לא תקין");
    if (!method) problems.push("לא כתוב איך ניתן האישור");
    if (price === undefined) problems.push(AD_ERROR_HE.priceMin);
    const { ad, error } = checkAd({
      name: get("name"), subjects: findSubjects(get("subjects")).slice(0, LIMITS.subjects), grades: gradesFromList(get("grades")), city: get("city"),
      places: findPlaces(get("places")), langs: langsFromList(get("langs")), priceMin: price?.[0] ?? null, priceMax: price?.[1] ?? null, description: get("description"),
    });
    if (error) problems.push(AD_ERROR_HE[error]);
    return { line: i + 2, name: get("name").slice(0, 40), ad, email, consentAt, method, problems, foreign: !!ad && scriptOf(ad.description) !== "he" };
  });
  return { rows };
}

/** Marks rows that must not be added: already on the board, already registered, or asked to be removed. */
async function markKnown(rows: ImportRow[]) {
  const emails = rows.flatMap((r) => (r.email && !r.problems.length ? [r.email] : []));
  if (!emails.length) return;
  const [ads, owners, out] = await Promise.all([
    prisma.tutorAd.findMany({ where: { contactEmail: { in: emails } }, select: { contactEmail: true } }),
    prisma.learningAccount.findMany({ where: { email: { in: emails }, tutorAds: { some: {} } }, select: { email: true } }),
    prisma.tutorOptOut.findMany({ where: { fingerprint: { in: emails.map(optOutFingerprint) } }, select: { fingerprint: true } }),
  ]);
  const have = new Set([...ads.map((a) => a.contactEmail), ...owners.map((o) => o.email.toLowerCase())]), gone = new Set(out.map((o) => o.fingerprint));
  for (const r of rows)
    if (r.email && !r.problems.length) r.known = gone.has(optOutFingerprint(r.email)) ? "ביקש/ה להסיר את הפרטים, לא יתווסף" : have.has(r.email) ? "כבר נמצא/ת בלוח" : undefined;
}
export async function previewImport(text: string) {
  const result = readImport(text);
  await markKnown(result.rows);
  return result;
}
/** Adds the valid new rows. `publish` approves the Hebrew ones; other languages always wait for a reviewer who reads them. */
export async function runImport(text: string, publish: boolean) {
  const { rows, error } = await previewImport(text);
  if (error) return { added: 0, approved: 0, error };
  const ready = rows.filter((r) => r.ad && !r.problems.length && !r.known);
  const now = new Date();
  const { count } = await prisma.tutorAd.createMany({
    skipDuplicates: true,
    data: ready.map((r) => {
      const live = publish && !r.foreign, script = scriptOf(r.ad!.description);
      return {
        contactEmail: r.email!, locale: script === "latin" ? "en" : mailLocale(script), consentVersion: CONSENT_VERSION, consentAt: r.consentAt!, consentMethod: "import: " + r.method,
        ...(live ? { live: adJson(r.ad!), status: "APPROVED", approvedAt: now } : { draft: adJson(r.ad!), status: "PENDING" }),
      };
    }),
  });
  return { added: count, approved: publish ? ready.filter((r) => !r.foreign).length : 0 };
}

/** Tells imported tutors what is stored and how to remove it. Safe to run again: only unsent notices go out. */
export async function sendImportNotices(send = sendTutorMail, pause = 600) {
  const rows = await prisma.tutorAd.findMany({ where: { contactEmail: { not: null }, noticeAt: null }, select: { id: true, contactEmail: true, locale: true, draft: true, live: true }, take: MAX_ROWS });
  const open = await boardOpen();
  let sent = 0;
  for (const r of rows) {
    const token = newToken();
    // Skip an ad that was removed, or whose notice went out, while this loop was running.
    const { count } = await prisma.tutorAd.updateMany({ where: { id: r.id, noticeAt: null }, data: { manageToken: hashToken(token) } });
    if (!count) continue;
    const ad = (r.draft ?? r.live) as unknown as TutorAdData;
    if (await send({ to: r.contactEmail!, locale: mailLocale(r.locale), name: ad.name, kind: "imported", open, token, key: "tutor-notice-" + hashToken(token).slice(0, 24) })) {
      await prisma.tutorAd.updateMany({ where: { id: r.id }, data: { noticeAt: new Date() } });
      sent++;
    }
    if (pause) await new Promise((done) => setTimeout(done, pause));
  }
  return { sent, left: rows.length - sent };
}
