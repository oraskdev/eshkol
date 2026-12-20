import { rateChange } from "./rate-change";
import { weightedGrades } from "./weighted";
import { createHash } from "node:crypto";
import { Rng, seedOf, type BankItem, type Family } from "./core";
import { earlyFamilies } from "./early";
import { middleFamilies } from "./middle";
import { upperFamilies } from "./upper";

export type { BankItem } from "./core";

export const bankFamilies: Family[] = [...earlyFamilies, ...middleFamilies, ...upperFamilies, weightedGrades, rateChange];

const cache = new Map<string, BankItem[]>();

/** Deterministic exercises for one family, unique by wording, with limited repeats of the same numbers. */
export function familyItems(id: string): BankItem[] {
  const hit = cache.get(id);
  if (hit) return hit;
  const fam = bankFamilies.find((f) => f.id === id);
  if (!fam) return [];
  const r = new Rng(seedOf("practice-bank:" + fam.id));
  const prompts = new Set<string>();
  const cores = new Map<string, number>();
  const cap = fam.cap ?? 2;
  const items: BankItem[] = [];
  let attempts = 0;
  while (items.length < fam.count && attempts < fam.count * 60) {
    attempts++;
    const d = fam.make(r);
    if (prompts.has(d.prompt)) continue;
    const key = d.ctx + "|" + d.core.join(",");
    const seen = cores.get(key) ?? 0;
    if (seen >= cap) continue;
    cores.set(key, seen + 1);
    prompts.add(d.prompt);
    items.push({ family: fam.id, index: items.length, skill: fam.skill, prompt: d.prompt, answer: d.answer, value: d.value, why: d.why, params: d.params });
  }
  cache.set(id, items);
  return items;
}

export function allBankItems() {
  return bankFamilies.flatMap((f) => familyItems(f.id));
}

/** The practice that belongs to one lesson: every family attached to it, in a stable order. */
export function lessonBank(slug: string) {
  const fams = bankFamilies.filter((f) => f.lessons.includes(slug));
  const items = fams.flatMap((f) => familyItems(f.id));
  return { skills: fams.map((f) => f.skill), items };
}

export function bankLessons() {
  return [...new Set(bankFamilies.flatMap((f) => f.lessons))];
}

/** Same serialisation as the worked-exercise digest used elsewhere, shortened to 16 hex characters. */
export function bankDigest(item: Pick<BankItem, "prompt" | "answer" | "why">) {
  return createHash("sha256").update(JSON.stringify([item.prompt, item.answer, item.why])).digest("hex").slice(0, 16);
}

function normalise(text: string) {
  return text
    .normalize("NFC")
    .replace(/[−–]/g, "-")
    .replace(/[×xX*]/g, "×")
    .replace(/[₪°%]|ס״מ|מטרים|מטר|גרם|דקות|שקלים|ימים|שעות|סמ״ק|סמ״ר/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function asNumber(text: string): number | null {
  // A space between the whole part and the numerator changes the value.
  const t = text.replace(/\s*\/\s*/g, "/").replace(",", ".");
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  const f = /^(-?\d+)\/(\d+)$/.exec(t);
  if (f && Number(f[2]) !== 0) return Number(f[1]) / Number(f[2]);
  const m = /^(\d+)(?:\s+|\s*ו־?\s*)(\d+)\/(\d+)$/.exec(t);
  if (m && Number(m[3]) !== 0) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  return null;
}

/** Checks a learner's typed response against the canonical answer. Equivalent numbers and fractions count. */
export function checkResponse(item: BankItem, response: string) {
  if (item.family === "rate-change") {
    // A percent sign on a point difference changes the unit of the answer.
    const points = item.params._kind === "points" || item.params._kind === "cohorts";
    const numeric = response.trim().replace(points ? /\s*נקודות אחוז$/ : /\s*[%٪]$/, "").trim();
    return asNumber(numeric) === Number(item.value);
  }
  const want = normalise(item.value), got = normalise(response);
  if (!got) return false;
  if (got === want) return true;
  if (/שארית/.test(want)) {
    const w = want.match(/-?\d+/g), g = got.match(/-?\d+/g);
    return !!w && !!g && g.length === 2 && w[0] === g[0] && w[1] === g[1];
  }
  if (want.startsWith("(")) {
    const w = want.match(/-?\d+(\.\d+)?/g), g = got.match(/-?\d+(\.\d+)?/g);
    return !!w && !!g && g.length === 2 && Number(w[0]) === Number(g[0]) && Number(w[1]) === Number(g[1]);
  }
  if (/×10\^/.test(want)) {
    const w = /^(-?[\d.]+)×10\^(-?\d+)$/.exec(want.replace(/\s/g, "")), g = /^(-?[\d.]+)×10\^(-?\d+)$/.exec(got.replace(/\s/g, ""));
    return !!w && !!g && Math.abs(Number(w[1]) * 10 ** Number(w[2]) - Number(g[1]) * 10 ** Number(g[2])) <= Math.abs(Number(w[1]) * 10 ** Number(w[2])) * 1e-9;
  }
  if (/^\d+(×\d+)+$/.test(want.replace(/\s/g, ""))) {
    const sorted = (s: string) => s.replace(/\s/g, "").split("×").map(Number).sort((a, b) => a - b).join("×");
    return sorted(want) === sorted(got);
  }
  if (/^\d{1,2}:\d{2}$/.test(want)) return got.replace(/^0/, "") === want;
  const a = asNumber(want), b = asNumber(got);
  return a !== null && b !== null && Math.abs(a - b) < 1e-9;
}
