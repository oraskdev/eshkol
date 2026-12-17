// Intersect the fixed line y = x + 1 with y = mx + b.
// Keep both coordinates exact, even when the plotted point falls between ticks.
function fraction(top: number, bottom: number) {
  let a = Math.abs(top), b = Math.abs(bottom);
  while (b) [a, b] = [b, a % b];
  const n = top / a * Math.sign(bottom);
  const d = Math.abs(bottom) / a;
  return d === 1 ? String(n) : n + "/" + d;
}

export function intersect(m: number, b: number) {
  const coefficient = 1 - m, offset = b - 1;
  if (coefficient === 0) return { kind: offset === 0 ? "same" : "parallel" } as const;
  return {
    kind: "point" as const,
    x: offset / coefficient || 0,
    y: (offset + coefficient) / coefficient || 0,
    label: "(" + fraction(offset, coefficient) + ", " + fraction(offset + coefficient, coefficient) + ")",
  };
}

export function expression(m: number, b: number) {
  if (!m) return String(b);
  const term = m === 1 ? "x" : m === -1 ? "−x" : m + "x";
  return term + (b ? (b > 0 ? " + " : " − ") + Math.abs(b) : "");
}
