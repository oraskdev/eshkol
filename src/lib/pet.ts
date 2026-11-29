/**
 * Virtual pet rules — pure functions, unit tested.
 * Design rule: positive reinforcement only. Stats drift down slowly but stop
 * at a comfortable floor, so a child who was away for a week comes back to a
 * pet that is happy to see them, never a sad or "dying" one.
 */
export type PetStats = { hunger: number; happiness: number; energy: number; cleanliness: number };
export type PetAction = "feed" | "play" | "clean" | "sleep";

export const PET_TYPES = [
  { key: "grapey", nameHe: "עֲנָבוֹן", color: "#8b5cf6", belly: "#ddd0ff" },
  { key: "dragon", nameHe: "דרקונצ׳יק", color: "#34d399", belly: "#d1fae5" },
  { key: "unicorn", nameHe: "חד־קרן", color: "#f9a8d4", belly: "#fff1f7" },
  { key: "robopup", nameHe: "רובו־כלבלב", color: "#60a5fa", belly: "#dbeafe" },
  { key: "dino", nameHe: "דינו", color: "#fb923c", belly: "#ffedd5" },
  { key: "starcat", nameHe: "חתול הכוכבים", color: "#facc15", belly: "#fef9c3" },
] as const;
export type PetTypeKey = (typeof PET_TYPES)[number]["key"];

export const PET_ACCESSORIES = [
  { key: "bow", nameHe: "פפיון", emoji: "🎀", price: 20 },
  { key: "glasses", nameHe: "משקפי שמש", emoji: "🕶️", price: 25 },
  { key: "scarf", nameHe: "צעיף", emoji: "🧣", price: 25 },
  { key: "hat", nameHe: "כובע קסמים", emoji: "🎩", price: 30 },
  { key: "cape", nameHe: "גלימת גיבור", emoji: "🦸", price: 50 },
  { key: "crown", nameHe: "כתר", emoji: "👑", price: 60 },
] as const;

export const STAT_FLOOR = 35;
const DECAY_PER_HOUR = 3;

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));

export function decayStats(stats: PetStats, updatedAt: Date, now: Date): PetStats {
  const hours = Math.max(0, (now.getTime() - updatedAt.getTime()) / 36e5);
  const drop = hours * DECAY_PER_HOUR;
  const d = (v: number) => (v <= STAT_FLOOR ? v : clamp(Math.max(STAT_FLOOR, v - drop)));
  return { hunger: d(stats.hunger), happiness: d(stats.happiness), energy: d(stats.energy), cleanliness: d(stats.cleanliness) };
}

export function applyAction(stats: PetStats, action: PetAction): { stats: PetStats; xp: number } {
  const s = { ...stats };
  let key: keyof PetStats;
  switch (action) {
    case "feed":
      key = "hunger";
      s.hunger = clamp(s.hunger + 30);
      break;
    case "play":
      key = "happiness";
      s.happiness = clamp(s.happiness + 28);
      s.energy = clamp(Math.max(STAT_FLOOR, s.energy - 8));
      break;
    case "clean":
      key = "cleanliness";
      s.cleanliness = clamp(s.cleanliness + 35);
      break;
    case "sleep":
      key = "energy";
      s.energy = clamp(s.energy + 40);
      break;
  }
  // Caring only gives XP when the pet actually needed it (no button mashing).
  const xp = stats[key] < 95 ? 5 : 0;
  return { stats: s, xp };
}

export function xpForNextLevel(level: number): number {
  return 30 + level * 20;
}

export function addXp(level: number, xp: number, gained: number): { level: number; xp: number; leveledUp: boolean } {
  let l = level;
  let x = xp + Math.max(0, gained);
  let up = false;
  while (x >= xpForNextLevel(l) && l < 50) {
    x -= xpForNextLevel(l);
    l += 1;
    up = true;
  }
  return { level: l, xp: x, leveledUp: up };
}

export type PetStage = "baby" | "kid" | "champion";
export function stageFor(level: number): PetStage {
  return level >= 7 ? "champion" : level >= 3 ? "kid" : "baby";
}
export const STAGE_HE: Record<PetStage, string> = { baby: "גור קטן", kid: "חבר גדל", champion: "אלוף הכיתה" };

export function moodOf(stats: PetStats): { emoji: string; textHe: string } {
  const avg = (stats.hunger + stats.happiness + stats.energy + stats.cleanliness) / 4;
  if (avg >= 80) return { emoji: "🤩", textHe: "מאושר לגמרי!" };
  if (avg >= 60) return { emoji: "😊", textHe: "מרגיש מצוין" };
  return { emoji: "🥰", textHe: "שמח שבאת! רוצה קצת פינוק" };
}

export function pickPetType(rand: () => number = Math.random): PetTypeKey {
  return PET_TYPES[Math.floor(rand() * PET_TYPES.length)].key;
}

export function sanitizePetName(raw: string): string {
  return raw.replace(/[^\p{L}\p{N} '\-״׳]/gu, "").trim().slice(0, 14);
}
