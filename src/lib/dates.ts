/** Date helpers. The class lives in Israel, so "today" is Asia/Jerusalem. */
const TZ = "Asia/Jerusalem";

export function todayInIsrael(now = new Date()): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** A UTC-midnight Date for an Israel calendar day (matches @db.Date columns). */
export function israelDate(now = new Date()): Date {
  const { y, m, d } = todayInIsrael(now);
  return new Date(Date.UTC(y, m - 1, d));
}

export function isBirthdayToday(birthday: Date | null | undefined, now = new Date()): boolean {
  if (!birthday) return false;
  const t = todayInIsrael(now);
  return birthday.getUTCMonth() + 1 === t.m && birthday.getUTCDate() === t.d;
}

/** Days until the next occurrence of the birthday (0 = today). */
export function daysUntilBirthday(birthday: Date, now = new Date()): number {
  const t = todayInIsrael(now);
  const today = Date.UTC(t.y, t.m - 1, t.d);
  let next = Date.UTC(t.y, birthday.getUTCMonth(), birthday.getUTCDate());
  if (next < today) next = Date.UTC(t.y + 1, birthday.getUTCMonth(), birthday.getUTCDate());
  return Math.round((next - today) / 864e5);
}

export function formatHeDate(date: Date, withYear = false): string {
  return new Intl.DateTimeFormat("he-IL", { timeZone: "UTC", day: "numeric", month: "long", ...(withYear ? { year: "numeric" } : {}) }).format(date);
}

export function formatHeDateTime(date: Date): string {
  return new Intl.DateTimeFormat("he-IL", { timeZone: TZ, day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

/** New streak length given the last active day. Missing a day just restarts at 1 — no shaming. */
export function nextStreak(lastActive: Date | null, currentStreak: number, now = new Date()): number {
  const today = israelDate(now).getTime();
  if (!lastActive) return 1;
  const diff = Math.round((today - lastActive.getTime()) / 864e5);
  if (diff <= 0) return Math.max(1, currentStreak);
  if (diff === 1) return currentStreak + 1;
  return 1;
}

export function parseDateInput(v: string | null | undefined): Date | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toDateInput(d: Date | null | undefined): string {
  return d ? d.toISOString().slice(0, 10) : "";
}
