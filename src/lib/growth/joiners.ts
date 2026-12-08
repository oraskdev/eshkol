import { CHANNEL_HE } from "./entry";

/** Non-identifying fields of a public learning account used by the joiners report. */
export type JoinerRow = {
  createdAt: Date;
  verified: boolean;
  active: boolean;
  persona: string | null;
  signupMethod: string | null;
  signupAction: string | null;
  signupPath: string | null;
  signupChannel: string | null;
  signupSource: string | null;
  signupCampaign: string | null;
  signupLanding: string | null;
  signupDevice: string | null;
  signupLocale: string | null;
};

export const NOT_RECORDED = "לא נשמר";
const LOCALE_HE: Record<string, string> = { he: "עברית", ru: "רוסית", ar: "ערבית", en: "אנגלית" };
const DEVICE_HE: Record<string, string> = { mobile: "נייד", desktop: "מחשב", tablet: "טאבלט" };

export type Tally = { name: string; count: number; verified: number; active: number };

/** Groups joiners by one dimension. Missing values are shown as "not recorded", never guessed. */
export function tally(rows: JoinerRow[], pick: (r: JoinerRow) => string | null, label: (v: string) => string = (v) => v): Tally[] {
  const map = new Map<string, Tally>();
  for (const r of rows) {
    const raw = pick(r);
    const name = raw ? label(raw) : NOT_RECORDED;
    const t = map.get(name) ?? { name, count: 0, verified: 0, active: 0 };
    t.count++;
    if (r.verified) t.verified++;
    if (r.active) t.active++;
    map.set(name, t);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const channelLabel = (v: string) => CHANNEL_HE[v] ?? v;
export const localeLabel = (v: string) => LOCALE_HE[v] ?? v;
export const deviceLabel = (v: string) => DEVICE_HE[v] ?? v;

/** Joiners per UTC day across the whole period, zero-filled. */
export function perDay(rows: JoinerRow[], first: string, last: string) {
  const counts = new Map<string, number>();
  for (const r of rows) {
    const d = r.createdAt.toISOString().slice(0, 10);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const out: { day: string; count: number }[] = [];
  for (let t = Date.parse(first + "T00:00:00Z"); t <= Date.parse(last + "T00:00:00Z") && out.length < 400; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push({ day, count: counts.get(day) ?? 0 });
  }
  return out;
}

/** Joiners per measured entry for each channel. Only channels with entries get a rate. */
export function channelConversion(rows: JoinerRow[], entries: { bucket: string; count: number }[]) {
  const joined = new Map<string, number>();
  for (const r of rows) if (r.signupChannel) joined.set(r.signupChannel, (joined.get(r.signupChannel) ?? 0) + 1);
  const visits = new Map<string, number>();
  for (const e of entries) visits.set(e.bucket, (visits.get(e.bucket) ?? 0) + e.count);
  const keys = new Set([...visits.keys(), ...joined.keys()]);
  return [...keys]
    .map((k) => ({ channel: k, name: channelLabel(k), entries: visits.get(k) ?? 0, joiners: joined.get(k) ?? 0 }))
    .sort((a, b) => b.entries - a.entries || b.joiners - a.joiners);
}
