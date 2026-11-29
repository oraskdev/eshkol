/**
 * Cartoon avatar configuration. Every avatar wears the same school uniform
 * shirt (colour + emblem come from the class branding), only the child
 * features differ.
 */
export type AvatarConfig = {
  skin: number;
  hair: number;
  hairColor: number;
  eyes: number;
  glasses: boolean;
};

export const SKIN_TONES = ["#ffe0c2", "#f6c9a0", "#e5a878", "#c98958", "#9a6238", "#6f4324"];
export const HAIR_COLORS = ["#2a1a12", "#4a2c17", "#7a4a22", "#c98a3c", "#e8c56a", "#d9542b"];
export const EYE_COLORS = ["#3b2416", "#5a3a1e", "#2f6b4a", "#2c5f96"];
export const HAIR_STYLES = [
  { key: "short", nameHe: "קצר" },
  { key: "spiky", nameHe: "קוצים" },
  { key: "curly", nameHe: "תלתלים" },
  { key: "long", nameHe: "ארוך" },
  { key: "ponytail", nameHe: "קוקו" },
  { key: "buns", nameHe: "קוקיות" },
  { key: "bob", nameHe: "קארה" },
] as const;

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic friendly placeholder for children without a custom avatar. */
export function defaultAvatar(seed: string): AvatarConfig {
  const h = hash(seed);
  return {
    skin: h % SKIN_TONES.length,
    hair: (h >>> 4) % HAIR_STYLES.length,
    hairColor: (h >>> 8) % HAIR_COLORS.length,
    eyes: (h >>> 12) % EYE_COLORS.length,
    glasses: (h >>> 16) % 6 === 0,
  };
}

const int = (v: unknown, max: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isInteger(n) && n >= 0 && n < max ? n : 0;
};

export function parseAvatarConfig(raw: unknown, seed: string): AvatarConfig {
  if (!raw || typeof raw !== "object") return defaultAvatar(seed);
  const r = raw as Record<string, unknown>;
  return {
    skin: int(r.skin, SKIN_TONES.length),
    hair: int(r.hair, HAIR_STYLES.length),
    hairColor: int(r.hairColor, HAIR_COLORS.length),
    eyes: int(r.eyes, EYE_COLORS.length),
    glasses: r.glasses === true || r.glasses === "true" || r.glasses === "on",
  };
}
