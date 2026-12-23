// Map game places (approximate latitude and longitude) and the shape sets for the shape game.
import { pick, sample, shuffle, type Rng } from "./rng";

/** `side` says where the name is written next to the dot: west (over the sea), east or below. */
export type Place = { name: string; lat: number; lon: number; level: number; note: string; side: "w" | "e" | "s" };

export const PLACES: Place[] = [
  { name: "ירושלים", lat: 31.78, lon: 35.21, level: 0, side: "e", note: "בירת ישראל, בהרי יהודה" },
  { name: "תל אביב–יפו", lat: 32.08, lon: 34.78, level: 0, side: "w", note: "עיר גדולה על חוף הים התיכון" },
  { name: "חיפה", lat: 32.79, lon: 34.99, level: 0, side: "w", note: "עיר נמל למרגלות הכרמל" },
  { name: "באר שבע", lat: 31.25, lon: 34.79, level: 0, side: "e", note: "העיר הגדולה בנגב" },
  { name: "אילת", lat: 29.56, lon: 34.95, level: 0, side: "e", note: "העיר הדרומית ביותר, על חוף מפרץ אילת" },
  { name: "טבריה", lat: 32.79, lon: 35.53, level: 0, side: "e", note: "עיר על חוף הכנרת" },
  { name: "אשדוד", lat: 31.8, lon: 34.65, level: 0, side: "w", note: "עיר נמל בדרום מישור החוף" },
  { name: "נתניה", lat: 32.33, lon: 34.86, level: 0, side: "w", note: "עיר חוף בשרון" },
  { name: "נצרת", lat: 32.7, lon: 35.3, level: 1, side: "s", note: "עיר גדולה בגליל התחתון" },
  { name: "צפת", lat: 32.96, lon: 35.5, level: 1, side: "e", note: "עיר הררית בגליל העליון" },
  { name: "עכו", lat: 32.93, lon: 35.08, level: 1, side: "w", note: "עיר עתיקה על חוף מפרץ חיפה" },
  { name: "קריית שמונה", lat: 33.21, lon: 35.57, level: 1, side: "e", note: "עיר בצפון עמק החולה" },
  { name: "דימונה", lat: 31.07, lon: 35.03, level: 1, side: "e", note: "עיר בנגב, מזרחית לבאר שבע" },
  { name: "מצפה רמון", lat: 30.61, lon: 34.8, level: 2, side: "e", note: "יישוב על שפת מכתש רמון" },
  { name: "אשקלון", lat: 31.67, lon: 34.57, level: 2, side: "w", note: "עיר חוף בדרום מישור החוף" },
  { name: "הר חרמון", lat: 33.3, lon: 35.77, level: 2, side: "e", note: "ההר הגבוה בצפון, יש בו שלג בחורף" },
  { name: "בית שאן", lat: 32.5, lon: 35.5, level: 2, side: "e", note: "עיר בעמק בית שאן, ליד הירדן" },
  { name: "ערד", lat: 31.26, lon: 35.21, level: 2, side: "e", note: "עיר במדבר, ממערב לים המלח" },
  { name: "עין גדי", lat: 31.46, lon: 35.39, level: 2, side: "w", note: "נווה מדבר על חוף ים המלח" },
];

/** Map frame in degrees. */
export const MAP_BOX = { north: 33.4, south: 29.45, west: 34.2, east: 35.95 };
export const MAP_W = 300;
export const MAP_H = 640;
/**
 * The drawing is wider than the frame so names fit beside the dots: sea to the west, neighbouring land to the east.
 * It also starts above the frame: the banner with a fact or a correction lies over the top of the map, and the
 * northern places (Mount Hermon, Kiryat Shmona) must stay visible under it.
 */
export const MAP_VIEW = { x: -80, w: 460, y: -50, h: MAP_H + 50 };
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
/** The Mediterranean: the coast from Lebanon down to Sinai, closed along the western edge of the drawing. */
export const SEA: [number, number][] = [
  [33.4, 33.7], [33.4, 35.3], [33.27, 35.2], ...LAND.slice(0, 13), [31.13, 33.8], [31.12, 33.7],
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
export const mapRounds = (level: number) => (level === 0 ? 8 : 10);
/** The places asked in one run: no place twice, every place that is new at this level, then older ones. */
export function mapRun(level: number, rng: Rng): Place[] {
  const all = placesFor(level);
  const newer = shuffle(rng, all.filter((p) => p.level === level));
  const older = shuffle(rng, all.filter((p) => p.level < level));
  return shuffle(rng, [...newer, ...older].slice(0, mapRounds(level)));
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

/** Name labels on the map, in map units. */
export const LABEL_FONT = 22;
export function labelBox(p: Place) {
  const at = project(p.lat, p.lon);
  const w = [...p.name].length * LABEL_FONT * 0.52;
  if (p.side === "s") return { x1: at.x - w / 2, x2: at.x + w / 2, y: at.y + 26 };
  return p.side === "w" ? { x1: at.x - 14 - w, x2: at.x - 14, y: at.y } : { x1: at.x + 14, x2: at.x + 14 + w, y: at.y };
}
/** Distance from a tap to a place: to its dot, and to its written name when names are shown. */
export function tapDistance(p: Place, x: number, y: number, labels = false) {
  const at = project(p.lat, p.lon);
  const dot = Math.hypot(at.x - x, at.y - y);
  if (!labels) return dot;
  const b = labelBox(p);
  return Math.min(dot, Math.hypot(Math.max(b.x1 - x, 0, x - b.x2), b.y - y));
}
export type Tap = { kind: "none" } | { kind: "place"; place: Place } | { kind: "unclear"; places: Place[] };
/**
 * What a finger tap means. A tap near one dot picks it. A tap that could mean two neighbouring dots
 * (their distances differ by `margin` or less) is "unclear": the game then opens a magnifier and asks,
 * so a tap between two close cities is never counted as a mistake.
 */
export function resolveTap(places: Place[], x: number, y: number, radius: number, margin: number, labels = false): Tap {
  const near = places.map((place) => ({ place, d: tapDistance(place, x, y, labels) })).filter((c) => c.d <= radius).sort((a, b) => a.d - b.d);
  if (!near.length) return { kind: "none" };
  if (near.length === 1 || near[1].d - near[0].d > margin) return { kind: "place", place: near[0].place };
  return { kind: "unclear", places: near.filter((c) => c.d - near[0].d <= margin).map((c) => c.place) };
}
/** The magnifier shows a square of this many map units, centred between the unclear places. */
export const LENS_SPAN = 110;
export function lensCentre(places: Place[]) {
  const pts = places.map((p) => project(p.lat, p.lon));
  return { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
}
/** Names in the magnifier are drawn at half size (the picture is enlarged). */
export const LENS_FONT = LABEL_FONT / 2;
export const lensLabelWidth = (p: Place) => [...p.name].length * LENS_FONT * 0.6;
/**
 * Where a name is written inside the magnifier, so that it is always whole: beside the dot on its usual
 * side when the whole name fits there, else under the dot (never on the other side, where the
 * neighbour's name may be) and pushed sideways into the picture. A place whose dot is outside the magnifier gets no name (a piece of a name is worse than none).
 */
export function lensLabel(p: Place, centre: { x: number; y: number }): { x: number; y: number; anchor: "start" | "middle" | "end" } | null {
  const at = project(p.lat, p.lon), half = LENS_SPAN / 2, pad = 3, gap = 7, w = lensLabelWidth(p);
  const x1 = centre.x - half + pad, x2 = centre.x + half - pad, y1 = centre.y - half + pad, y2 = centre.y + half - pad;
  if (at.x < x1 || at.x > x2 || at.y < y1 + LENS_FONT / 2 || at.y > y2 - LENS_FONT / 2) return null;
  if (p.side === "w" && at.x - gap - w >= x1) return { x: at.x - gap, y: at.y, anchor: "end" };
  if (p.side === "e" && at.x + gap + w <= x2) return { x: at.x + gap, y: at.y, anchor: "start" };
  const y = at.y + 13 + LENS_FONT / 2 <= y2 ? at.y + 13 : at.y - 13;
  return { x: Math.max(x1 + w / 2, Math.min(x2 - w / 2, at.x)), y, anchor: "middle" };
}
export const mapSeconds = (level: number) => [12, 10, 10][Math.min(level, 2)];
/** Seconds the names stay on the map before the questions start (medium level only). */
export const mapStudySeconds = (level: number) => (level === 1 ? 8 : 0);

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
/** Colours of the falling shapes, in the order of the drawing palette. `m`/`f`: Hebrew adjective forms. */
export const SHAPE_COLORS: { m: string; f: string }[] = [
  { m: "ורוד", f: "ורודה" }, { m: "כחול", f: "כחולה" }, { m: "ירוק", f: "ירוקה" },
  { m: "כתום", f: "כתומה" }, { m: "סגול", f: "סגולה" }, { m: "צהוב", f: "צהובה" },
];
/** Colours a rule may ask for: orange and yellow only fall as extras, because they are easy to mix up. */
export const RULE_COLORS = [0, 1, 2, 4];
export type ShapeTarget = { kind?: ShapeKind; sides?: number; color?: number; label: string };
export type Piece = { kind: ShapeKind; color: number };
export const shapeKinds = (level: number): ShapeKind[] =>
  level === 0 ? ["circle", "square", "triangle"] : level === 1 ? ["circle", "square", "triangle", "rectangle", "rhombus", "oval"] : ["circle", "triangle", "square", "rectangle", "rhombus", "pentagon", "hexagon"];
const sidesLabel = (sides: number) => (sides === 4 ? "כל צורה עם 4 צלעות" : "צורה עם " + sides + " צלעות");
export function shapeTarget(level: number, rng: Rng, previous?: string): ShapeTarget {
  for (;;) {
    let t: ShapeTarget;
    if (level >= 2) {
      const sides = pick(rng, [3, 4, 5, 6]);
      t = { sides, label: sidesLabel(sides) };
    } else {
      const kind = pick(rng, shapeKinds(level));
      t = { kind, label: SHAPES[kind].name };
    }
    if (t.label !== previous) return t;
  }
}
export const shapeRounds = (level: number) => [3, 4, 5][Math.min(level, 2)];
/**
 * The targets of one run, all different. Easy: each of the three shapes once. Medium: four of six shapes.
 * Hard mixes three kinds of rule: a number of sides, a shape in one colour, and a colour with a number of sides.
 */
export function shapeRun(level: number, rng: Rng): ShapeTarget[] {
  if (level < 2) return sample(rng, shapeKinds(level), shapeRounds(level)).map((kind) => ({ kind, label: SHAPES[kind].name }));
  const [s1, s2, s3] = sample(rng, [3, 4, 5, 6], 3);
  const [k1, k2] = sample(rng, shapeKinds(2), 2);
  const [c1, c2, c3] = sample(rng, RULE_COLORS, 3);
  const rest = shuffle(rng, [
    { sides: s2, label: sidesLabel(s2) },
    { kind: k1, color: c1, label: SHAPES[k1].name + " " + SHAPE_COLORS[c1].m },
    { kind: k2, color: c2, label: SHAPES[k2].name + " " + SHAPE_COLORS[c2].m },
    { sides: s3, color: c3, label: "צורה " + SHAPE_COLORS[c3].f + " עם " + s3 + " צלעות" },
  ]);
  // The run opens with the plain rule, then the colour rules come in.
  return [{ sides: s1, label: sidesLabel(s1) }, ...rest];
}
/** Does a falling shape fit the rule? Without a colour only the shape is compared. */
export const matchesShape = (t: ShapeTarget, kind: ShapeKind, color?: number) =>
  (t.kind ? t.kind === kind : SHAPES[kind].sides === t.sides) && (t.color === undefined || color === undefined || t.color === color);
/** About 40% of falling shapes match the target. */
export function fallingShape(level: number, t: ShapeTarget, rng: Rng): ShapeKind {
  const kinds = shapeKinds(level);
  const yes = kinds.filter((k) => matchesShape(t, k));
  const no = kinds.filter((k) => !matchesShape(t, k));
  return rng() < 0.4 ? pick(rng, yes) : pick(rng, shuffle(rng, no));
}
/** A falling shape with its colour. With a colour rule the near misses fall too: right shape in a wrong colour and the reverse. */
export function fallingPiece(level: number, t: ShapeTarget, rng: Rng): Piece {
  const kinds = shapeKinds(level);
  const yes = kinds.filter((k) => matchesShape(t, k));
  const no = kinds.filter((k) => !matchesShape(t, k));
  const anyColor = () => Math.floor(rng() * SHAPE_COLORS.length);
  const roll = rng();
  if (t.color === undefined) return { kind: roll < 0.4 ? pick(rng, yes) : pick(rng, no), color: anyColor() };
  const other = SHAPE_COLORS.map((_, i) => i).filter((c) => c !== t.color);
  if (roll < 0.4) return { kind: pick(rng, yes), color: t.color };
  if (roll < 0.65) return { kind: pick(rng, yes), color: pick(rng, other) };
  if (roll < 0.9) return { kind: pick(rng, no), color: t.color };
  return { kind: pick(rng, no), color: pick(rng, other) };
}
/**
 * The rhombus in the 64-unit shape box: corners of 60 and 120 degrees and much taller than wide,
 * so it cannot be taken for a square that stands on a corner.
 */
export const RHOMBUS_POINTS: [number, number][] = [[32, 3], [48.7, 32], [32, 61], [15.3, 32]];
/** Shapes that are told apart by how they stand never spin: they only sway a few degrees. */
export const SWAY_ONLY: ShapeKind[] = ["square", "rectangle", "rhombus"];
export const SHAPE_SWAY = 6;
/** Rotation of a falling shape in degrees after `age` seconds; `spin` is 1 or -1. */
export const shapeTilt = (kind: ShapeKind, age: number, spin: number) =>
  SWAY_ONLY.includes(kind) ? Math.sin(age * 2.4) * SHAPE_SWAY * spin : age * 40 * spin;
/** How a falling shape is called in a message, with its colour when the rule is about colour. */
export const pieceName = (p: Piece, t: ShapeTarget) => SHAPES[p.kind].name + (t.color === undefined ? "" : " " + SHAPE_COLORS[p.color].m);

/* ---------- Lanes for falling objects (shapes, letter drops) ---------- */
export const FALL_LANES = 4;
/** A new object starts in a lane only after the one before it fell this far (percent of the field height). */
export const LANE_GAP = 26;
export const FALL_START = -8;
export const laneX = (lane: number, lanes = FALL_LANES) => ((lane + 0.5) / lanes) * 100;
/** Every object in a lane falls at the same speed, so one never catches up with another. */
export const laneSpeed = (lane: number, base: number) => base * [1, 1.14, 0.9, 1.07, 0.95][lane % 5];
/** Lanes where a new object can start without touching the last one that started there. */
export function freeLanes(items: readonly { x: number; y: number }[], lanes = FALL_LANES, gap = LANE_GAP): number[] {
  return Array.from({ length: lanes }, (_, i) => i).filter((i) => !items.some((f) => Math.abs(f.x - laneX(i, lanes)) < 0.5 && f.y - FALL_START < gap));
}
