import "server-only";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";
import type { Locale } from "@/lib/i18n/config";
import { approvedMatching } from "./ads";
import type { Grade, Subject, TutorAdData } from "./options";

/** Set when the owner opens the board to parents. Until then visitors see no tutor details anywhere. */
export const BOARD_KEY = "tutors-open";
let known: { open: boolean; at: number } | undefined;
export async function boardOpen(now = Date.now()) {
  // Every lesson page asks, so the answer is kept for a minute.
  if (!known || now - known.at > 60_000 || now < known.at)
    known = { open: !!(await prisma.editorialSetting.findUnique({ where: { key: BOARD_KEY } }))?.enabled, at: now };
  return known.open;
}

/** What anyone may see without an account: never the name, the description or an address. */
export type TutorSummary = Pick<TutorAdData, "subjects" | "grades" | "city" | "places" | "langs" | "priceMin" | "priceMax">;
/**
 * Up to three approved tutors for a lesson. Tutors who teach in the page's language come first;
 * the order inside each group changes daily, so the same three do not always win.
 */
export async function tutorsFor(need: { subjects: Subject[]; grades: Grade[] }, locale: Locale, now = new Date()): Promise<TutorSummary[]> {
  const day = now.toISOString().slice(0, 10);
  const rows = (await approvedMatching(need.subjects, need.grades)).map((r) => ({ ad: r.ad, speaks: r.ad.langs.includes(locale), turn: hashToken(day + r.id) }));
  rows.sort((a, b) => Number(b.speaks) - Number(a.speaks) || (a.turn < b.turn ? -1 : 1));
  return rows.slice(0, 3).map(({ ad }) => ({
    subjects: ad.subjects, grades: ad.grades, city: ad.city, places: ad.places, langs: ad.langs, priceMin: ad.priceMin, priceMax: ad.priceMax,
  }));
}
