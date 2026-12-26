import { z } from "zod";
import { GRADE_KEYS, LIMITS, PLACE_KEYS, SUBJECT_KEYS, TEACH_LANG_KEYS, type TutorAdData } from "./options";
import { canonicalCity, hasContact } from "./parse";

const pick = <T extends string>(keys: readonly T[], max: number) =>
  z.array(z.enum(keys as [T, ...T[]])).min(1).max(max).transform((v) => keys.filter((k) => v.includes(k)));
const clean = (s: string) => s.normalize("NFC").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ");
const line = z.string().max(200).transform((s) => clean(s).replace(/\s+/g, " ").trim());
const price = z.number().int().min(LIMITS.price[0]).max(LIMITS.price[1]).nullable();

const shape = z.object({
  name: line.pipe(z.string().min(LIMITS.name[0]).max(LIMITS.name[1]).regex(/\p{L}{2}/u)),
  subjects: pick(SUBJECT_KEYS, LIMITS.subjects),
  grades: pick(GRADE_KEYS, GRADE_KEYS.length),
  city: line.pipe(z.string().max(40)).transform((s) => (s ? canonicalCity(s) : "")),
  places: pick(PLACE_KEYS, PLACE_KEYS.length),
  langs: pick(TEACH_LANG_KEYS, TEACH_LANG_KEYS.length),
  priceMin: price,
  priceMax: price,
  description: z.string().max(4000)
    .transform((s) => clean(s.replace(/\r\n?/g, "\n")).replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim())
    .pipe(z.string().min(LIMITS.description[0]).max(LIMITS.description[1])),
});

export type AdError = keyof TutorAdData | "contact";
/** An imported ad may leave out what the tutor did not state; the page then says so. */
const partial = shape.extend({
  grades: z.array(z.enum(GRADE_KEYS)), places: z.array(z.enum(PLACE_KEYS as [string, ...string[]])), langs: z.array(z.enum(TEACH_LANG_KEYS as [string, ...string[]])),
  description: z.string().max(4000)
    .transform((s) => clean(s.replace(/\r\n?/g, "\n")).replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim())
    .pipe(z.string().max(LIMITS.description[1])),
});
/** Validates one ad. The error names the first field to fix, or "contact" for contact details in free text. */
export function checkAd(input: unknown, imported = false): { ad: TutorAdData; error?: undefined } | { ad?: undefined; error: AdError } {
  const r = (imported ? partial : shape).safeParse(input);
  if (!r.success) return { error: (r.error.issues[0]?.path[0] as AdError) ?? "description" };
  const ad = r.data as TutorAdData;
  if ([ad.name, ad.city, ad.description].some(hasContact)) return { error: "contact" };
  if (!imported && !ad.city && ad.places.some((p) => p !== "online")) return { error: "city" };
  if (ad.priceMin === null) ad.priceMax = null;
  else ad.priceMax ??= ad.priceMin;
  if (ad.priceMin !== null && ad.priceMax! < ad.priceMin) return { error: "priceMin" };
  return { ad };
}
