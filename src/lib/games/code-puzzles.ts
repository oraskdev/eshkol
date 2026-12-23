// Coding and ordering puzzles: robot programs, turtle drawing, sorting by swaps
// and doing tasks in an order that respects their dependencies.
import { int, pick, shuffle, type Rng } from "./rng";

/* ───────────── Robot program ───────────── */

export type Cmd = "F" | "L" | "R";
/** Screen directions: 0 up, 1 right, 2 down, 3 left. */
export type Heading = 0 | 1 | 2 | 3;
export type Robot = { size: number; walls: number[]; start: number; dir: Heading; goal: number; batteries: number[]; par: number; limit: number };

const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

/** One step forward, or -1 when it leaves the board or hits a wall. */
export function robotAhead(size: number, walls: readonly number[], pos: number, dir: Heading): number {
  const r = Math.floor(pos / size) + DR[dir], c = (pos % size) + DC[dir];
  if (r < 0 || c < 0 || r >= size || c >= size) return -1;
  const n = r * size + c;
  return walls.includes(n) ? -1 : n;
}

export type RobotFrame = { pos: number; dir: Heading; got: number[] };

/** Every position the robot passes through; `crash` is the index of the command that hit a wall. */
export function runRobot(b: Robot, program: Cmd[]): { frames: RobotFrame[]; crash: number } {
  let pos = b.start, dir = b.dir;
  let got: number[] = b.batteries.includes(pos) ? [pos] : [];
  const frames: RobotFrame[] = [{ pos, dir, got }];
  for (let i = 0; i < program.length; i++) {
    const c = program[i];
    if (c === "L") dir = ((dir + 3) % 4) as Heading;
    else if (c === "R") dir = ((dir + 1) % 4) as Heading;
    else {
      const n = robotAhead(b.size, b.walls, pos, dir);
      if (n < 0) return { frames, crash: i };
      pos = n;
      if (b.batteries.includes(pos) && !got.includes(pos)) got = [...got, pos];
    }
    frames.push({ pos, dir, got });
  }
  return { frames, crash: -1 };
}

export const robotWon = (b: Robot, f: RobotFrame) => f.pos === b.goal && f.got.length === b.batteries.length;

/** Shortest program that collects every battery and ends on the goal, or -1. */
export function robotPar(b: Omit<Robot, "par" | "limit">): number {
  const full = (1 << b.batteries.length) - 1;
  const bit = (p: number) => { const i = b.batteries.indexOf(p); return i < 0 ? 0 : 1 << i; };
  const key = (p: number, d: number, m: number) => (p * 4 + d) * 8 + m;
  const m0 = bit(b.start);
  const seen = new Set([key(b.start, b.dir, m0)]);
  let layer: [number, Heading, number][] = [[b.start, b.dir, m0]];
  for (let d = 0; layer.length; d++) {
    const next: [number, Heading, number][] = [];
    for (const [p, h, m] of layer) {
      if (p === b.goal && m === full) return d;
      const moves: [number, Heading, number][] = [
        [p, ((h + 1) % 4) as Heading, m],
        [p, ((h + 3) % 4) as Heading, m],
      ];
      const a = robotAhead(b.size, b.walls, p, h);
      if (a >= 0) moves.push([a, h, m | bit(a)]);
      for (const mv of moves) {
        const k = key(...mv);
        if (!seen.has(k)) { seen.add(k); next.push(mv); }
      }
    }
    layer = next;
  }
  return -1;
}

// The longest program is 14 commands (par + slack), which is two rows of seven slots on a phone.
const ROBOT_SHAPES = [
  { size: 5, walls: 4, batteries: 0, par: [4, 8], slack: 3 },
  { size: 6, walls: 7, batteries: 1, par: [7, 12], slack: 2 },
  { size: 6, walls: 8, batteries: 2, par: [9, 13], slack: 1 },
];

export function robotRound(level: number, rng: Rng): Robot {
  const s = ROBOT_SHAPES[Math.min(level, 2)];
  for (;;) {
    const cells = shuffle(rng, Array.from({ length: s.size * s.size }, (_, i) => i));
    const [start, goal] = cells;
    const batteries = cells.slice(2, 2 + s.batteries);
    const walls = cells.slice(2 + s.batteries, 2 + s.batteries + s.walls);
    const dir = int(rng, 0, 3) as Heading;
    const par = robotPar({ size: s.size, walls, start, dir, goal, batteries });
    if (par < s.par[0] || par > s.par[1]) continue;
    return { size: s.size, walls, start, dir, goal, batteries, par, limit: par + s.slack };
  }
}

/** What went wrong in a run that did not win, in words for the player; "" for a winning run. */
export function robotFault(b: Robot, program: Cmd[]): string {
  const { frames, crash } = runRobot(b, program);
  if (crash >= 0) return "בום! בפקודה " + (crash + 1) + " הרובוט נתקע בקיר";
  const last = frames[frames.length - 1];
  if (robotWon(b, last)) return "";
  if (last.got.length < b.batteries.length) return b.batteries.length - last.got.length === 1 ? "הרובוט לא אסף סוללה אחת" : "הרובוט לא אסף את כל הסוללות";
  return "התוכנית נגמרה והרובוט עוד לא על הדגל";
}

/* ───────────── Turtle drawing ───────────── */

export type Pt = [number, number];
/** A closed outline the turtle must trace: corners in order, the turtle starts at the first one facing the second. */
export type Outline = { points: Pt[]; turn: number; par: number; name: string };

const headingOf = (a: Pt, b: Pt) => ((Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) % 360) + 360) % 360;

/** Unit steps around a rectilinear outline given by its corners. */
export function unitSteps(corners: Pt[]): Pt[] {
  const out: Pt[] = [corners[0]];
  for (let i = 0; i < corners.length; i++) {
    const [x0, y0] = corners[i], [x1, y1] = corners[(i + 1) % corners.length];
    const n = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    for (let k = 1; k <= n; k++) out.push([x0 + Math.sign(x1 - x0) * k, y0 + Math.sign(y1 - y0) * k]);
  }
  out.pop();
  return out;
}

/**
 * `corners` go clockwise on the screen (only right turns on a rectangle). With `flip` the turtle walks
 * the same outline the other way round, so it needs left turns instead.
 */
function gridOutline(corners: Pt[], name: string, flip = false): Outline {
  const points = unitSteps(flip ? [corners[0], ...corners.slice(1).reverse()] : corners);
  // One step per unit edge, plus one turn at every corner except the starting one.
  return { points, turn: 90, par: points.length + corners.length - 1, name };
}

/** Turn angles offered on the hardest level. Every corner of every shape there needs exactly one of them. */
export const TURN_CHOICES = [45, 60, 90, 120, 135];

const R2 = Math.SQRT2;
/** Each side as [length, right turn after it]. `start` fixes the first heading so the shape stands upright. */
type Walk = { name: string; sides: [number, number][]; start?: number };
/** Every corner is the same turn: one decision for the whole shape. */
export const REGULAR_WALKS: Walk[] = [
  { name: "משולש שווה צלעות", sides: [[1, 120], [1, 120], [1, 120]] },
  { name: "ריבוע", sides: [[1, 90], [1, 90], [1, 90], [1, 90]] },
  { name: "משושה משוכלל", sides: [[1, 60], [1, 60], [1, 60], [1, 60], [1, 60], [1, 60]] },
  { name: "מתומן משוכלל", sides: [[1, 45], [1, 45], [1, 45], [1, 45], [1, 45], [1, 45], [1, 45], [1, 45]] },
];
/** Corners with different turns: the angle has to be read off the outline at each corner. */
export const MIXED_WALKS: Walk[] = [
  { name: "טרפז", sides: [[2, 120], [1, 60], [1, 60], [1, 120]] },
  { name: "מעוין", sides: [[1, 60], [1, 120], [1, 60], [1, 120]] },
  { name: "מקבילית", sides: [[2, 45], [1, 135], [2, 45], [1, 135]] },
  { name: "משולש ישר זווית", sides: [[1, 90], [1, 135], [R2, 135]] },
  { name: "טרפז ישר זווית", sides: [[2, 90], [1, 90], [1, 45], [R2, 135]] },
  { name: "בית", sides: [[2, 90], [1, 45], [R2, 90], [R2, 45], [1, 90]], start: 180 },
];

function walkOutline(w: Walk, start: number): Outline {
  const points: Pt[] = [[0, 0]];
  let heading = start;
  for (const [len, turn] of w.sides.slice(0, -1)) {
    const [x, y] = points[points.length - 1];
    const a = (heading * Math.PI) / 180;
    points.push([x + Math.cos(a) * len, y + Math.sin(a) * len]);
    heading += turn;
  }
  const turns = new Set(w.sides.map((s) => s[1]));
  return { points, turn: turns.size === 1 ? w.sides[0][1] : 0, par: w.sides.length * 2 - 1, name: w.name };
}

/**
 * `opts.flip` picks the walking direction on the grid levels (random when left out); `opts.round` is the
 * number of the drawing on the hardest level: the first is a regular polygon, the rest mix their angles.
 */
export function turtleRound(level: number, rng: Rng, opts: { flip?: boolean; round?: number } = {}): Outline {
  if (level < 2) {
    const flip = opts.flip ?? rng() < 0.5;
    if (level === 0) {
      const w = int(rng, 1, 3), h = int(rng, 1, 3);
      return gridOutline([[0, 0], [w, 0], [w, h], [0, h]], w === h ? "ריבוע" : "מלבן", flip);
    }
    const w = int(rng, 2, 4), h = int(rng, 2, 4);
    const cw = int(rng, 1, w - 1), ch = int(rng, 1, h - 1);
    const shapes: Pt[][] = [
      [[0, 0], [w, 0], [w, ch], [cw, ch], [cw, h], [0, h]],
      [[0, 0], [cw, 0], [cw, ch], [w, ch], [w, h], [0, h]],
    ];
    if (w >= 3) shapes.push([[0, 0], [1, 0], [1, ch], [w - 1, ch], [w - 1, 0], [w, 0], [w, h], [0, h]]);
    return gridOutline(pick(rng, shapes), "צורה במשבצות", flip);
  }
  const w = pick(rng, opts.round === 0 ? REGULAR_WALKS : opts.round === undefined ? [...REGULAR_WALKS, ...MIXED_WALKS] : MIXED_WALKS);
  return walkOutline(w, w.start ?? pick(rng, [0, 90, 180, 270]));
}

/** True when the outline runs clockwise on the screen, so its outer corners are right turns. */
export function outlineClockwise(o: Outline) {
  let area = 0;
  o.points.forEach(([x, y], i) => {
    const [nx, ny] = o.points[(i + 1) % o.points.length];
    area += x * ny - nx * y;
  });
  return area > 0;
}

/**
 * Names one drawing, so a level never asks for the same one twice. The same outline walked the other
 * way round, or from another corner, has the same name.
 */
export const outlineKey = (o: Outline) => o.name + ":" + o.points.map((p) => p.map((v) => Math.round(v * 100)).join(",")).sort().join(";");

/** Heading in degrees (screen coordinates, 0 = right, 90 = down) of outline edge i. */
export const edgeHeading = (o: Outline, i: number) => headingOf(o.points[i], o.points[(i + 1) % o.points.length]);

export const sameHeading = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180) < 1;


/* ───────────── Sorting by swapping any two cars ───────────── */

/** For each place in the train, whether the car standing there is already in its final place. */
export const carsHome = (cars: number[]) => {
  const order = [...cars].sort((a, b) => a - b);
  return cars.map((v, i) => v === order[i]);
};

/**
 * The fewest swaps of any two cars that sort the train: the number of cars minus the number of cycles of
 * the arrangement (a car in its final place is a cycle of its own). A swap inside one cycle brings the
 * train one swap closer; a swap between two cycles pushes it one swap away, so careless swaps cost moves.
 */
export function sortPar(cars: number[]): number {
  const order = [...cars].sort((a, b) => a - b);
  const seen = cars.map(() => false);
  let cycles = 0;
  for (let i = 0; i < cars.length; i++) {
    if (seen[i]) continue;
    cycles++;
    for (let j = i; !seen[j]; j = order.indexOf(cars[j])) seen[j] = true;
  }
  return cars.length - cycles;
}

// At most six cars: on a 360px phone that keeps every car at least 44px wide. `par` is the range of fewest swaps.
export const sortShape = (level: number) =>
  [{ cars: 4, min: 1, max: 9, par: [2, 3] }, { cars: 5, min: 1, max: 20, par: [3, 4] }, { cars: 6, min: 10, max: 99, par: [4, 5] }][Math.min(level, 2)];

export function sortRound(level: number, rng: Rng): number[] {
  const s = sortShape(level);
  for (;;) {
    const set = new Set<number>();
    while (set.size < s.cars) set.add(int(rng, s.min, s.max));
    const cars = shuffle(rng, [...set]);
    const par = sortPar(cars);
    if (par >= s.par[0] && par <= s.par[1]) return cars;
  }
}

export const isSorted = (a: number[]) => a.every((v, i) => i === 0 || a[i - 1] < v);

/**
 * Swaps the cars at places i and j; any two cars may be swapped, not only neighbours. `idle` says both
 * cars already stood in their final place, so the swap can only spoil the train. `wasted` says the train
 * is now one swap further from sorted than it was.
 */
export function swapCars(cars: number[], i: number, j: number): { cars: number[]; idle: boolean; wasted: boolean } {
  const home = carsHome(cars);
  const next = cars.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return { cars: next, idle: home[i] && home[j], wasted: sortPar(next) > sortPar(cars) };
}

/**
 * Swaps allowed on one train. Every wasted swap needs a second swap to repair it, so one careless swap
 * still fits (par + 2) and a second one does not.
 */
export const sortBudget = (par: number) => par + 3;

/** Full points for sorting in the fewest swaps, eight fewer for each extra swap. */
export const sortPoints = (moves: number, par: number) => Math.max(20, 20 + par * 6 - Math.max(0, moves - par) * 8);

/* ───────────── Tasks with dependencies ───────────── */

export type Project = { name: string; tasks: string[]; needs: number[][] };

export const PROJECTS: Project[] = [
  {
    name: "כרזה לכיתה",
    tasks: ["בוחרים נושא", "אוספים נתונים", "משרטטים תרשים", "כותבים כותרת", "מרכיבים את הכרזה"],
    needs: [[], [0], [1], [0], [2, 3]],
  },
  {
    name: "כריך לבית הספר",
    tasks: ["שוטפים ידיים", "מוציאים פרוסות לחם", "שוטפים ירקות", "חותכים את הירקות", "מורחים גבינה על הלחם", "מניחים ירקות על הלחם", "סוגרים את הכריך"],
    needs: [[], [0], [0], [2], [1], [3, 4], [5]],
  },
  {
    name: "שותלים פרח",
    tasks: ["בוחרים מקום שמשי", "קונים שתיל", "חופרים גומה", "מכניסים את השתיל לגומה", "מכסים באדמה", "משקים"],
    needs: [[], [], [0], [1, 2], [3], [4]],
  },
  {
    name: "אופים עוגה",
    tasks: ["מחממים את התנור", "שוברים ביצים לקערה", "מוסיפים קמח וסוכר", "מערבבים לבלילה", "שופכים לתבנית", "אופים בתנור", "מחכים שהעוגה תתקרר", "מקשטים"],
    needs: [[], [], [], [1, 2], [3], [0, 4], [5], [6]],
  },
  {
    name: "יוצאים לבית הספר",
    tasks: ["מתעוררים", "מתלבשים", "אוכלים ארוחת בוקר", "מצחצחים שיניים", "נועלים נעליים", "יוצאים מהבית"],
    needs: [[], [0], [0], [2], [1], [3, 4]],
  },
  {
    name: "שולחים מכתב לסבתא",
    tasks: ["כותבים מכתב", "מקפלים ומכניסים למעטפה", "כותבים כתובת על המעטפה", "קונים בול", "מדביקים בול על המעטפה", "שמים בתיבת הדואר"],
    needs: [[], [0], [], [], [3], [1, 2, 4]],
  },
  {
    name: "ניסוי במדעים",
    tasks: ["שואלים שאלה", "כותבים השערה", "מכינים ציוד", "עורכים את הניסוי", "רושמים תוצאות", "כותבים מסקנה"],
    needs: [[], [0], [0], [1, 2], [3], [4]],
  },
  {
    name: "בונים סוכה",
    tasks: ["בוחרים מקום בחצר", "מקימים שלד", "מחברים דפנות", "מניחים סכך", "מכינים קישוטים", "תולים קישוטים", "מכניסים שולחן וכיסאות"],
    needs: [[], [0], [1], [2], [], [3, 4], [2]],
  },
  {
    name: "מכבסים בגדים",
    tasks: ["ממיינים לבנים וצבעוניים", "מכניסים בגדים למכונה", "מוסיפים אבקת כביסה", "מפעילים את המכונה", "תולים לייבוש", "מקפלים", "מסדרים בארון"],
    needs: [[], [0], [1], [2], [3], [4], [5]],
  },
  {
    name: "מסיבת יום הולדת",
    tasks: ["קובעים תאריך", "מכינים רשימת אורחים", "שולחים הזמנות", "קונים בלונים", "מנפחים בלונים", "מקבלים את האורחים"],
    needs: [[], [0], [1], [], [3], [2, 4]],
  },
  {
    name: "מכינים פיצה",
    tasks: ["לשים בצק", "מחכים שהבצק יתפח", "מחממים את התנור", "מרדדים את הבצק", "מורחים רוטב עגבניות", "מפזרים גבינה", "אופים בתנור", "חותכים למשולשים"],
    needs: [[], [0], [], [1], [3], [4], [2, 5], [6]],
  },
  {
    name: "הצגה בכיתה",
    tasks: ["בוחרים סיפור", "מחלקים תפקידים", "לומדים את הטקסט", "מכינים תלבושות", "מציירים תפאורה", "עושים חזרה כללית", "מציגים מול ההורים"],
    needs: [[], [0], [1], [1], [0], [2, 3, 4], [5]],
  },
  {
    name: "גינת ירק",
    tasks: ["בוחרים ערוגה", "מנכשים עשבים", "מוסיפים קומפוסט", "קונים זרעים", "זורעים", "משקים", "קוטפים ירקות"],
    needs: [[], [0], [1], [], [2, 3], [4], [5]],
  },
  {
    name: "עיתון כיתתי",
    tasks: ["בוחרים שם לעיתון", "מחלקים נושאים לכותבים", "כותבים כתבות", "מצלמים תמונות", "בודקים שגיאות כתיב", "מעצבים את העמודים", "מדפיסים", "מחלקים לכיתות"],
    needs: [[], [0], [1], [1], [2], [3, 4], [5], [6]],
  },
  {
    name: "יוצאים לטיול",
    tasks: ["בוחרים יעד", "בודקים את תחזית מזג האוויר", "מכינים רשימת ציוד", "אורזים תיק", "ממלאים בקבוק מים", "נועלים נעלי הליכה", "יוצאים לדרך"],
    needs: [[], [0], [1], [2], [], [], [3, 4, 5]],
  },
  {
    name: "מכינים סלט פירות",
    tasks: ["שוטפים ידיים", "שוטפים את הפירות", "מקלפים את התפוז", "חותכים את הפירות", "שמים בקערה", "סוחטים מעל מיץ לימון", "מערבבים ומגישים"],
    needs: [[], [], [0, 1], [0, 1], [2, 3], [4], [5]],
  },
];

/** Easy: up to six tasks. Medium: six or seven. Hard: seven or eight, with the rules in a list. */
export const projectsFor = (level: number) =>
  PROJECTS.filter((p) => (level === 0 ? p.tasks.length <= 6 : level === 1 ? p.tasks.length === 6 || p.tasks.length === 7 : p.tasks.length >= 7));

/** The projects of a level in a random order, for a run in which no project comes up twice. */
export const projectBag = (level: number, rng: Rng) => shuffle(rng, projectsFor(level));

export const taskReady = (p: Project, done: number[], i: number) => !done.includes(i) && p.needs[i].every((n) => done.includes(n));

export const missingNeeds = (p: Project, done: number[], i: number) => p.needs[i].filter((n) => !done.includes(n));

export function isValidOrder(p: Project, order: number[]) {
  const done: number[] = [];
  for (const i of order) {
    if (!taskReady(p, done, i)) return false;
    done.push(i);
  }
  return done.length === p.tasks.length;
}
