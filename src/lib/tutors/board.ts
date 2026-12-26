import "server-only";
import { prisma } from "@/lib/db";
import { getAuth } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/tokens";
import type { Locale } from "@/lib/i18n/config";
import { adData, approvedMatching, shown, teaches } from "./ads";
import { mailLocale, sendTutorMail } from "./mail";
import { GRADE_KEYS, LIMITS, SUBJECT_KEYS, TEACH_LANG_KEYS, type Grade, type Subject, type TeachLang, type TutorAdData } from "./options";
import { canonicalCity } from "./parse";

/** Set when the owner opens the board to parents. Until then visitors see no tutor details anywhere. */
export const BOARD_KEY = "tutors-open";
/** The owner's rule for opening, so that the first parents do not meet an empty board. */
export const OPEN_FROM = { tutors: 30, firstGrade: 15 } as const;
let known: { open: boolean; at: number } | undefined;
export async function boardOpen(now = Date.now()) {
  // Every lesson page asks, so the answer is kept for a minute.
  if (!known || now - known.at > 60_000 || now < known.at)
    known = { open: !!(await prisma.editorialSetting.findUnique({ where: { key: BOARD_KEY } }))?.enabled, at: now };
  return known.open;
}
/** "preview": still closed, but the super admin may look. */
export async function boardView(): Promise<"open" | "preview" | "closed"> {
  if (await boardOpen()) return "open";
  const auth = await getAuth();
  return auth?.isSuperAdmin && !auth.childView ? "preview" : "closed";
}
export async function boardCounts() {
  const [tutors, firstGrade, noticesLeft] = await Promise.all([
    prisma.tutorAd.count({ where: shown }),
    prisma.tutorAd.count({ where: { AND: [shown, teaches("subjects", ["first-grade"])] } }),
    prisma.tutorAd.count({ where: { AND: [shown, { openingNotice: true, openingSentAt: null, ownerId: { not: null } }] } }),
  ]);
  return { tutors, firstGrade, noticesLeft, ready: tutors >= OPEN_FROM.tutors && firstGrade >= OPEN_FROM.firstGrade };
}
/** Opening needs enough tutors; closing is always possible. */
export async function setBoardOpen(open: boolean) {
  if (open && !(await boardCounts()).ready) return false;
  await prisma.editorialSetting.upsert({ where: { key: BOARD_KEY }, create: { key: BOARD_KEY, enabled: open }, update: { enabled: open } });
  known = undefined;
  return true;
}
/** One e-mail to each tutor who asked to hear about the opening, however many ads they have. */
export async function sendOpeningNotices(send = sendTutorMail, pause = 600) {
  if (!(await boardOpen())) return 0;
  const rows = await prisma.tutorAd.findMany({
    where: { AND: [shown, { openingNotice: true, openingSentAt: null }] },
    select: { ownerId: true, live: true, locale: true, owner: { select: { email: true } } }, distinct: ["ownerId"], take: 1000,
  });
  let sent = 0;
  for (const r of rows) {
    if (!r.owner || !r.ownerId) continue;
    if (await send({ to: r.owner.email, locale: mailLocale(r.locale), name: adData(r.live)!.name, kind: "opened", key: "tutor-opened-" + r.ownerId })) {
      await prisma.tutorAd.updateMany({ where: { ownerId: r.ownerId }, data: { openingSentAt: new Date() } });
      sent++;
    }
    if (pause) await new Promise((done) => setTimeout(done, pause));
  }
  return sent;
}

/** What anyone may see without an account: never the name, the description or an address. */
export type TutorSummary = Pick<TutorAdData, "subjects" | "grades" | "city" | "places" | "langs" | "priceMin" | "priceMax">;
const summary = (ad: TutorAdData): TutorSummary =>
  ({ subjects: ad.subjects, grades: ad.grades, city: ad.city, places: ad.places, langs: ad.langs, priceMin: ad.priceMin, priceMax: ad.priceMax });
/** Tutors who teach in the page's language first; the order inside each group changes daily, so nobody is always on top. */
function fairOrder<R extends { id: string; ad: TutorAdData }>(rows: R[], locale: Locale, now: Date) {
  const day = now.toISOString().slice(0, 10);
  return rows
    .map((r) => ({ r, speaks: r.ad.langs.includes(locale), turn: hashToken(day + r.id) }))
    .sort((a, b) => Number(b.speaks) - Number(a.speaks) || (a.turn < b.turn ? -1 : 1))
    .map(({ r }) => r);
}
/** Up to three approved tutors for a lesson. */
export async function tutorsFor(need: { subjects: Subject[]; grades: Grade[] }, locale: Locale, now = new Date()): Promise<TutorSummary[]> {
  return fairOrder(await approvedMatching(need.subjects, need.grades), locale, now).slice(0, 3).map((r) => summary(r.ad));
}

export type Filters = { subject?: Subject; grade?: Grade; lang?: TeachLang; city?: string; online?: true; max?: number };
type Query = Record<string, string | string[] | undefined>;
/** Reads the filter form; anything unknown is ignored. */
export function readFilters(q: Query): Filters {
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string).trim() : "");
  const pick = <T extends string>(keys: readonly T[], v: string) => keys.find((k) => k === v);
  const f: Filters = { subject: pick(SUBJECT_KEYS, one("subject")), grade: pick(GRADE_KEYS, one("grade")), lang: pick(TEACH_LANG_KEYS, one("lang")) };
  const city = one("city").slice(0, 40), max = Math.trunc(Number(one("max")));
  if (city) f.city = canonicalCity(city);
  if (one("online") === "1") f.online = true;
  if (max >= LIMITS.price[0] && max <= LIMITS.price[1]) f.max = max;
  return JSON.parse(JSON.stringify(f));
}
export type BoardItem = TutorSummary & { id: string; name?: string; description?: string; byPhone?: boolean };
export const BOARD_PAGE = 20;
/** Tutors who did not state it stay in the list, after those who match; the page says what to ask. */
const orUnstated = (path: "grades" | "langs", key: string) => ({ OR: [teaches(path, [key]), { live: { path: [path], equals: [] } }] });
/** One page of the board. The name and the description are added only for a signed-in reader. */
export async function searchTutors(f: Filters, o: { locale: Locale; member: boolean; page?: number; now?: Date }) {
  const rows = await prisma.tutorAd.findMany({
    where: { AND: [
      shown,
      ...(f.subject ? [teaches("subjects", [f.subject])] : []),
      ...(f.grade ? [orUnstated("grades", f.grade)] : []),
      ...(f.lang ? [orUnstated("langs", f.lang)] : []),
      ...(f.online ? [teaches("places", ["online"])] : []),
      ...(f.city ? [{ live: { path: ["city"], equals: f.city } }] : []),
    ] },
    select: { id: true, live: true }, orderBy: { id: "asc" }, take: 3000,
  });
  // A tutor whose price is by talk stays in the list: the parent can ask.
  const all = rows.map((r) => ({ id: r.id, ad: adData(r.live)! })).filter(({ ad }) => !f.max || ad.priceMin === null || ad.priceMin <= f.max);
  const pages = Math.max(1, Math.ceil(all.length / BOARD_PAGE)), page = Math.min(Math.max(1, o.page ?? 1), pages);
  const stated = ({ ad }: { ad: TutorAdData }) => (!f.grade || ad.grades.includes(f.grade)) && (!f.lang || ad.langs.includes(f.lang));
  const ordered = fairOrder(all, o.locale, o.now ?? new Date());
  const items = [...ordered.filter(stated), ...ordered.filter((r) => !stated(r))].slice((page - 1) * BOARD_PAGE, page * BOARD_PAGE)
    .map(({ id, ad }): BoardItem => ({ id, ...summary(ad), ...(o.member ? { name: ad.name, description: ad.description } : {}) }));
  return { items, total: all.length, page, pages };
}
export async function boardAd(id: string, member: boolean): Promise<BoardItem | null> {
  if (!/^[a-z0-9]{20,40}$/.test(id)) return null;
  const row = await prisma.tutorAd.findFirst({ where: { AND: [{ id }, shown] }, select: { live: true, ownerId: true, contactPhone: true } });
  const ad = row && adData(row.live);
  return ad ? { id, ...summary(ad), byPhone: !row.ownerId && !!row.contactPhone, ...(member ? { name: ad.name, description: ad.description } : {}) } : null;
}
