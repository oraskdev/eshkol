// Map game places (approximate latitude and longitude) and the shape sets for the shape game.
import { pick, shuffle, type Rng } from "./rng";

export type Place = { name: string; lat: number; lon: number; level: number; note: string };

export const PLACES: Place[] = [
  { name: "ירושלים", lat: 31.78, lon: 35.21, level: 0, note: "בירת ישראל, בהרי יהודה" },
  { name: "תל אביב–יפו", lat: 32.08, lon: 34.78, level: 0, note: "עיר גדולה על חוף הים התיכון" },
  { name: "חיפה", lat: 32.79, lon: 34.99, level: 0, note: "עיר נמל למרגלות הכרמל" },
  { name: "באר שבע", lat: 31.25, lon: 34.79, level: 0, note: "העיר הגדולה בנגב" },
  { name: "אילת", lat: 29.56, lon: 34.95, level: 0, note: "העיר הדרומית ביותר, על חוף מפרץ אילת" },
  { name: "טבריה", lat: 32.79, lon: 35.53, level: 1, note: "עיר על חוף הכנרת" },
  { name: "נצרת", lat: 32.7, lon: 35.3, level: 1, note: "עיר גדולה בגליל התחתון" },
  { name: "אשדוד", lat: 31.8, lon: 34.65, level: 1, note: "עיר נמל בדרום מישור החוף" },
  { name: "צפת", lat: 32.96, lon: 35.5, level: 1, note: "עיר הררית בגליל העליון" },
  { name: "עכו", lat: 32.93, lon: 35.08, level: 1, note: "עיר עתיקה על חוף מפרץ חיפה" },
  { name: "נתניה", lat: 32.33, lon: 34.86, level: 1, note: "עיר חוף בשרון" },
  { name: "קריית שמונה", lat: 33.21, lon: 35.57, level: 2, note: "עיר בצפון עמק החולה" },
  { name: "דימונה", lat: 31.07, lon: 35.03, level: 2, note: "עיר בנגב, מזרחית לבאר שבע" },
  { name: "מצפה רמון", lat: 30.61, lon: 34.8, level: 2, note: "יישוב על שפת מכתש רמון" },
  { name: "אשקלון", lat: 31.67, lon: 34.57, level: 2, note: "עיר חוף בדרום מישור החוף" },
  { name: "הר חרמון", lat: 33.3, lon: 35.77, level: 2, note: "ההר הגבוה בצפון, יש בו שלג בחורף" },
  { name: "בית שאן", lat: 32.5, lon: 35.5, level: 2, note: "עיר בעמק בית שאן, ליד הירדן" },
];

/** Map frame in degrees. */
export const MAP_BOX = { north: 33.4, south: 29.45, west: 34.2, east: 35.95 };
export const MAP_W = 300;
export const MAP_H = 640;
export const project = (lat: number, lon: number) => ({
  x: ((lon - MAP_BOX.west) / (MAP_BOX.east - MAP_BOX.west)) * MAP_W,
  y: ((MAP_BOX.north - lat) / (MAP_BOX.north - MAP_BOX.south)) * MAP_H,
});

/** Schematic land outline: the Mediterranean coast, the Gulf of Eilat, the Arava and the Jordan valley. */
export const LAND: [number, number][] = [
  [33.09, 35.1], [33.0, 35.09], [32.92, 35.07], [32.83, 35.03], [32.83, 34.96], [32.69, 34.93], [32.45, 34.87],
  [32.33, 34.84], [32.17, 34.8], [32.07, 34.75], [31.8, 34.63], [31.67, 34.55], [31.32, 34.22], [30.88, 34.4],
  [30.3, 34.6], [29.49, 34.9], [29.55, 34.97], [29.9, 35.07], [30.5, 35.17], [31.05, 35.4], [31.75, 35.55],
  [32.2, 35.56], [32.7, 35.58], [32.8, 35.66], [33.05, 35.72], [33.33, 35.82], [33.28, 35.58], [33.1, 35.5], [33.09, 35.1],
];
export const KINNERET = { lat: 32.82, lon: 35.59, rLat: 0.09, rLon: 0.055 };
export const DEAD_SEA: [number, number][] = [[31.75, 35.5], [31.75, 35.56], [31.4, 35.57], [31.1, 35.47], [31.1, 35.4], [31.4, 35.4]];

export const placesFor = (level: number) => PLACES.filter((p) => p.level <= level);
export function mapQuestion(level: number, rng: Rng, previous?: string): Place {
  const fresh = placesFor(level).filter((p) => p.name !== previous);
  // Favour the places that are new at this level.
  const newer = fresh.filter((p) => p.level === level);
  return pick(rng, newer.length && rng() < 0.6 ? newer : fresh);
}
/** The place under a tap: the nearest dot within `radius` map units. */
export function placeAt(level: number, x: number, y: number, radius = 26): Place | undefined {
  let best: Place | undefined, bestD = radius;
  for (const p of placesFor(level)) {
    const q = project(p.lat, p.lon);
    const d = Math.hypot(q.x - x, q.y - y);
    if (d <= bestD) { best = p; bestD = d; }
  }
  return best;
}
export const mapSeconds = (level: number) => [12, 10, 10][Math.min(level, 2)];

/* ---------- Shapes ---------- */
export type ShapeKind = "circle" | "square" | "triangle" | "rectangle" | "rhombus" | "pentagon" | "hexagon" | "oval";
export const SHAPES: Record<ShapeKind, { name: string; sides: number }> = {
  circle: { name: "עיגול", sides: 0 },
  oval: { name: "אליפסה", sides: 0 },
  triangle: { name: "משולש", sides: 3 },
  square: { name: "ריבוע", sides: 4 },
  rectangle: { name: "מלבן", sides: 4 },
  rhombus: { name: "מעוין", sides: 4 },
  pentagon: { name: "מחומש", sides: 5 },
  hexagon: { name: "משושה", sides: 6 },
};
export type ShapeTarget = { kind?: ShapeKind; sides?: number; label: string };
export const shapeKinds = (level: number): ShapeKind[] =>
  level === 0 ? ["circle", "square", "triangle"] : level === 1 ? ["circle", "square", "triangle", "rectangle", "rhombus", "oval"] : ["circle", "triangle", "square", "rectangle", "rhombus", "pentagon", "hexagon"];
export function shapeTarget(level: number, rng: Rng, previous?: string): ShapeTarget {
  for (;;) {
    let t: ShapeTarget;
    if (level >= 2) {
      const sides = pick(rng, [3, 4, 5, 6]);
      t = { sides, label: sides === 4 ? "כל צורה עם 4 צלעות" : "צורה עם " + sides + " צלעות" };
    } else {
      const kind = pick(rng, shapeKinds(level));
      t = { kind, label: SHAPES[kind].name };
    }
    if (t.label !== previous) return t;
  }
}
export const matchesShape = (t: ShapeTarget, kind: ShapeKind) => (t.kind ? t.kind === kind : SHAPES[kind].sides === t.sides);
/** About 40% of falling shapes match the target. */
export function fallingShape(level: number, t: ShapeTarget, rng: Rng): ShapeKind {
  const kinds = shapeKinds(level);
  const yes = kinds.filter((k) => matchesShape(t, k));
  const no = kinds.filter((k) => !matchesShape(t, k));
  return rng() < 0.4 ? pick(rng, yes) : pick(rng, shuffle(rng, no));
}
