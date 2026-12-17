// Coordinates in unit squares measured from the bottom left.
export function mosaic(triangle: boolean, x: number, y: number) {
  const corners = [3 * x, (8 - x) * (6 - y) / 2, 4 * y];
  const area = triangle ? 48 - corners.reduce((a, b) => a + b, 0) : 6 * y;
  const solved = triangle
    ? [area === 22, area === 19 && x === 5, area === 16 && y === 4]
    : [area === 30 && x === 2, area === 30 && x === 0, area === 18 && x === 3];
  return { corners, area, solved };
}
