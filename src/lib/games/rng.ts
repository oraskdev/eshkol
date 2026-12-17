// Small deterministic helpers so every game's question generator can be tested with a fixed seed.
export type Rng = () => number;

/** mulberry32: a tiny seeded generator with a uniform output in [0, 1). */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max], both ends included. */
export const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pick = <T,>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)];

export function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** `count` different items from the list, in random order. */
export const sample = <T,>(rng: Rng, list: readonly T[], count: number): T[] => shuffle(rng, list).slice(0, count);

/** Wrong answers near the right one: distinct, never equal to it, never below `floor`. */
export function nearMisses(rng: Rng, answer: number, count: number, spread: number, floor = 0, extra: number[] = []): number[] {
  const out = new Set<number>();
  for (const e of extra) if (e !== answer && e >= floor && out.size < count) out.add(e);
  let guard = 0;
  while (out.size < count && guard++ < 500) {
    const d = int(rng, 1, Math.max(1, spread)) * (rng() < 0.5 ? -1 : 1);
    const v = answer + d;
    if (v !== answer && v >= floor) out.add(v);
  }
  // Fall back to counting upward so the list is always complete.
  for (let v = answer + 1; out.size < count; v++) out.add(v);
  return [...out];
}
