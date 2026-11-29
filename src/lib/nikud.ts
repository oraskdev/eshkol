import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

/**
 * Automatic nikud (vocalisation) for the whole site.
 *
 * The browser sends the plain Hebrew strings it is about to show; we answer
 * with vocalised versions. Every string is vocalised once (Dicta Nakdan, a
 * purpose-built academic Hebrew vocaliser) and then served from the
 * NikudCache table forever, so the provider sees each sentence only once.
 * If the provider is unreachable the text simply stays un-vocalised.
 */
const HEBREW = /[\u05D0-\u05EA]/;
const MARKS = /[\u0591-\u05C7]/;
export const MAX_NIKUD_TEXT = 1500;

export function nikudEnabled(): boolean {
  return process.env.NIKUD_ENABLED !== "false";
}

export function needsNikud(text: string): boolean {
  return HEBREW.test(text) && !MARKS.test(text) && text.length <= MAX_NIKUD_TEXT;
}

const key = (s: string) => createHash("sha256").update(s).digest("hex");

type DictaToken = { word: string; sep: boolean; options?: string[] };

/** Joins a Dicta response back into text (exported for tests). */
export function joinDicta(tokens: DictaToken[]): string {
  return tokens
    .map((t) => {
      if (t.sep || !t.options?.length) return t.word;
      // "|" marks prefix boundaries, U+05BD is a meteg — neither belongs in children's text.
      return t.options[0].replace(/\|/g, "").replace(/\u05BD/g, "");
    })
    .join("");
}

/**
 * Sanity check: vocalising may only add marks, drop the helper letters of
 * full spelling (kita with a yod -> without it) and normalise quote
 * characters. Anything else means the provider changed the text: reject.
 */
export function sameText(plain: string, vocalized: string): boolean {
  const norm = (s: string) =>
    s.replace(/[\u0591-\u05C7]/g, "").replace(/[\u05D9\u05D5]/g, "").replace(/['\u05F3\u2019]/g, "'").replace(/["\u05F4\u201C\u201D]/g, '"');
  return norm(plain) === norm(vocalized);
}

/** The vocaliser turns Hebrew geresh / gershayim into ASCII quotes; put them back. */
export function restoreQuotes(plain: string, vocalized: string): string {
  let out = vocalized;
  if (plain.includes("\u05F3") && !plain.includes("'")) out = out.replace(/'/g, "\u05F3");
  if (plain.includes("\u05F4") && !plain.includes('"')) out = out.replace(/"/g, "\u05F4");
  return out;
}

/**
 * People's names are never sent to the vocaliser: each one is swapped for a
 * neutral Latin token first and put back afterwards. This keeps children's
 * names private AND avoids wrong vocalisations of names.
 * A name also matches behind one prefix letter (e.g. "to-Name", "from-Name").
 */
export function maskNames(text: string, names: string[]): { text: string; names: string[] } {
  const found: string[] = [];
  let out = text;
  const sorted = [...new Set(names.map((n) => n.trim()).filter((n) => n.length >= 2))].sort((a, b) => b.length - a.length);
  for (const name of sorted) {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(^|[^\u05D0-\u05EA])([\u05D5\u05D1\u05DC\u05DE\u05DB\u05D4\u05E9]{0,2})" + esc + "(?![\u05D0-\u05EA])", "g");
    out = out.replace(re, (_m, before: string, prefix: string) => {
      found.push(name);
      return before + prefix + (prefix ? "-" : "") + "ZQ" + (found.length - 1) + "Z";
    });
  }
  return { text: out, names: found };
}

export function unmaskNames(text: string, names: string[]): string {
  return text.replace(/-?ZQ(\d+)Z/g, (_m, i: string) => names[Number(i)] ?? "");
}

async function dicta(text: string): Promise<string | null> {
  try {
    const res = await fetch(process.env.NIKUD_API_URL || "https://nakdan-5-1.loadbalancer.dicta.org.il/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: "nakdan", data: text, genre: "modern", addmorph: false, keepqq: false, nodageshdefmem: false, patachma: false, keepmetagim: false }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as DictaToken[];
    if (!Array.isArray(data)) return null;
    const out = restoreQuotes(text, joinDicta(data));
    return sameText(text, out) ? out : null;
  } catch {
    return null;
  }
}

/**
 * Returns plain → vocalised for every string it could resolve.
 * `allowProvider=false` answers from the cache only.
 */
export async function vocalize(texts: string[], allowProvider = true, protectedNames: string[] = []): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (!nikudEnabled()) return result;
  const wanted = [...new Set(texts.filter(needsNikud))].slice(0, 60);
  if (wanted.length === 0) return result;
  const cached = await prisma.nikudCache.findMany({ where: { hash: { in: wanted.map(key) } } });
  for (const c of cached) result[c.plain] = c.vocalized;
  const missing = wanted.filter((t) => !(t in result));
  if (!allowProvider || missing.length === 0) return result;

  const queue = [...missing];
  await Promise.all(
    Array.from({ length: Math.min(8, queue.length) }, async () => {
      for (let t = queue.shift(); t !== undefined; t = queue.shift()) {
        const masked = maskNames(t, protectedNames);
        const raw = masked.text === t ? await dicta(t) : HEBREW.test(masked.text.replace(/ZQ\d+Z/g, "")) ? await dicta(masked.text) : masked.text;
        const v = raw ? unmaskNames(raw, masked.names) : null;
        if (!v) continue;
        result[t] = v;
        await prisma.nikudCache.upsert({ where: { hash: key(t) }, update: { vocalized: v }, create: { hash: key(t), plain: t, vocalized: v } }).catch(() => {});
      }
    }),
  );
  return result;
}
