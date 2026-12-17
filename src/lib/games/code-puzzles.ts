// Coding and ordering puzzles: robot programs, turtle drawing, adjacent-swap sorting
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

const ROBOT_SHAPES = [
  { size: 5, walls: 4, batteries: 0, par: [4, 8], slack: 3 },
  { size: 6, walls: 7, batteries: 1, par: [7, 12], slack: 2 },
  { size: 6, walls: 8, batteries: 2, par: [10, 15], slack: 1 },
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

function gridOutline(corners: Pt[], name: string): Outline {
  const points = unitSteps(corners);
  // One step per unit edge, plus one turn at every corner except the starting one.
  return { points, turn: 90, par: points.length + corners.length - 1, name };
}

export function turtleRound(level: number, rng: Rng): Outline {
  if (level === 0) {
    const w = int(rng, 1, 3), h = int(rng, 1, 3);
    return gridOutline([[0, 0], [w, 0], [w, h], [0, h]], w === h ? "ריבוע" : "מלבן");
  }
  if (level === 1) {
    const w = int(rng, 2, 4), h = int(rng, 2, 4);
    const cw = int(rng, 1, w - 1), ch = int(rng, 1, h - 1);
    const shapes: Pt[][] = [
      [[0, 0], [w, 0], [w, ch], [cw, ch], [cw, h], [0, h]],
      [[0, 0], [cw, 0], [cw, ch], [w, ch], [w, h], [0, h]],
    ];
    if (w >= 3) shapes.push([[0, 0], [1, 0], [1, ch], [w - 1, ch], [w - 1, 0], [w, 0], [w, h], [0, h]]);
    return gridOutline(pick(rng, shapes), "צורה במשבצות");
  }
  const sides = pick(rng, [3, 4, 5, 6, 8]);
  const turn = 360 / sides;
  const start = pick(rng, [0, 90, 180, 270]);
  const points: Pt[] = [[0, 0]];
  for (let i = 1; i < sides; i++) {
    const [x, y] = points[i - 1];
    const a = ((start + (i - 1) * turn) * Math.PI) / 180;
    points.push([x + Math.cos(a), y + Math.sin(a)]);
  }
  const name = { 3: "משולש שווה צלעות", 4: "ריבוע", 5: "מחומש משוכלל", 6: "משושה משוכלל", 8: "מתומן משוכלל" }[sides]!;
  return { points, turn, par: sides * 2 - 1, name };
}

/** Heading in degrees (screen coordinates, 0 = right, 90 = down) of outline edge i. */
export const edgeHeading = (o: Outline, i: number) => headingOf(o.points[i], o.points[(i + 1) % o.points.length]);

export const sameHeading = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180) < 1;

/** Turn angles offered for a regular polygon: the right one and near misses. */
export const TURN_CHOICES = [45, 60, 72, 90, 120];

/* ───────────── Adjacent-swap sorting ───────────── */

export const inversions = (a: number[]) => {
  let n = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++;
  return n;
};

export const sortShape = (level: number) =>
  [{ cars: 4, max: 9, inv: [2, 4] }, { cars: 6, max: 20, inv: [5, 9] }, { cars: 7, max: 99, inv: [9, 15] }][Math.min(level, 2)];

export function sortRound(level: number, rng: Rng): number[] {
  const s = sortShape(level);
  for (;;) {
    const set = new Set<number>();
    while (set.size < s.cars) set.add(int(rng, 1, s.max));
    const cars = shuffle(rng, [...set]);
    const inv = inversions(cars);
    if (inv >= s.inv[0] && inv <= s.inv[1]) return cars;
  }
}

export const isSorted = (a: number[]) => a.every((v, i) => i === 0 || a[i - 1] < v);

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
];

export const projectsFor = (level: number) =>
  PROJECTS.filter((p) => (level === 0 ? p.tasks.length <= 6 : level === 1 ? p.tasks.length >= 6 : p.tasks.length >= 7));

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
