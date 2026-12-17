export type SearchMode = "linear" | "binary";

// One-based inclusive positions match the worked examples on the page.
export function nextCard(mode: SearchMode, lo: number, hi: number) {
  if (lo > hi) return null;
  return mode === "binary" ? Math.floor((lo + hi) / 2) : lo;
}

export function narrow(mode: SearchMode, lo: number, hi: number, value: number, target: number) {
  const position = nextCard(mode, lo, hi);
  if (position === null || value === target) return { lo, hi };
  if (mode === "binary" && value > target) return { lo, hi: position - 1 };
  return { lo: position + 1, hi };
}

export const searchDecks = {
  linear: [
    { cards: [43, 6, 29, 7, 21, 9, 14, 8], target: 7 },
    { cards: [21, 9, 4, 6, 18, 32, 4, 9], target: 4 },
    { cards: [7, 24, 13, 25, 9, 12, 20, 1], target: 8 },
    { cards: [7, 24, 13, 25, 9, 12, 20, 1], target: 1 },
  ],
  binary: [
    { cards: [2, 5, 9, 14, 20, 26, 33, 40], target: 20 },
    { cards: [3, 8, 11, 16, 17, 23, 27, 49], target: 6 },
    { cards: [4, 7, 10, 11, 18, 28, 33, 45], target: 45 },
    { cards: [4, 7, 10, 11, 18, 28, 33, 45], target: 11 },
  ],
} as const;
