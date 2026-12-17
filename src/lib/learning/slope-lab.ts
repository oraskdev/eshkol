function fraction(y: number, x: number) {
  if (x === 0) return "לא מוגדר";
  if (y === 0) return "0";
  let a = Math.abs(y), b = Math.abs(x);
  while (b) [a, b] = [b, a % b];
  const denominator = Math.abs(x) / a;
  return String(y * Math.sign(x) / a) + (denominator === 1 ? "" : "/" + denominator);
}

// A quarter turn takes (x, y) to (-y, x). Neither vector may have zero length.
export function slopeModel(x: number, y: number) {
  if (!x && !y) return null;
  return { slope: fraction(y, x), normal: fraction(x, -y), rotated: [-y, x] as const };
}
