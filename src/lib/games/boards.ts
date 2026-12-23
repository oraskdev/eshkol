// Board puzzles: queens, knight jumps, peg jumping, number paths and map colouring.
// Every generator returns a board that is known to be solvable.
import { int, pick, shuffle, type Rng } from "./rng";

/* ───────────── Queens ───────────── */

export type Cell = { r: number; c: number };

export const queensSize = (level: number) => [4, 5, 6][Math.min(level, 2)];

export const queenAttacks = (a: Cell, b: Cell) =>
  a.r === b.r || a.c === b.c || Math.abs(a.r - b.r) === Math.abs(a.c - b.c);

/** Every way to place n queens, as the column of the queen in each row. */
export function queenSolutions(n: number): number[][] {
  const out: number[][] = [];
  const cols: number[] = [];
  const go = (r: number) => {
    if (r === n) { out.push(cols.slice()); return; }
    for (let c = 0; c < n; c++) {
      if (cols.some((cc, rr) => queenAttacks({ r, c }, { r: rr, c: cc }))) continue;
      cols.push(c);
      go(r + 1);
      cols.pop();
    }
  };
  go(0);
  return out;
}

/** A board with one queen already fixed in place, taken from a real solution. */
export function queensRound(level: number, rng: Rng): { n: number; fixed: Cell; solution: number[] } {
  const n = queensSize(level);
  const solution = pick(rng, queenSolutions(n));
  const r = int(rng, 0, n - 1);
  return { n, fixed: { r, c: solution[r] }, solution };
}

/** The first placed queen that attacks the cell, or null. */
export const queenConflict = (queens: Cell[], cell: Cell) =>
  queens.find((q) => !(q.r === cell.r && q.c === cell.c) && queenAttacks(q, cell)) ?? null;

export const queensDone = (n: number, queens: Cell[]) =>
  queens.length === n && queens.every((q, i) => queens.every((p, j) => i === j || !queenAttacks(p, q)));

/* ───────────── Knight jumps ───────────── */

export type Knight = { size: number; start: number; stars: number[]; blocks: number[]; par: number };

export function knightTargets(size: number, pos: number, blocks: readonly number[] = []): number[] {
  const r = Math.floor(pos / size), c = pos % size;
  const out: number[] = [];
  for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
    const n = nr * size + nc;
    if (!blocks.includes(n)) out.push(n);
  }
  return out;
}

/** Fewest jumps to collect every star, or -1. */
export function knightPar(size: number, start: number, stars: number[], blocks: number[]): number {
  const full = (1 << stars.length) - 1;
  const bit = (p: number) => { const i = stars.indexOf(p); return i < 0 ? 0 : 1 << i; };
  const first = bit(start);
  const seen = new Set([start * 64 + first]);
  let layer = [[start, first]];
  for (let d = 0; layer.length; d++) {
    const nextLayer: number[][] = [];
    for (const [p, m] of layer) {
      if (m === full) return d;
      for (const t of knightTargets(size, p, blocks)) {
        const nm = m | bit(t);
        const k = t * 64 + nm;
        if (!seen.has(k)) { seen.add(k); nextLayer.push([t, nm]); }
      }
    }
    layer = nextLayer;
  }
  return -1;
}

const KNIGHT_SHAPES = [
  { size: 5, stars: 2, blocks: 0, par: [3, 6] },
  { size: 6, stars: 3, blocks: 3, par: [5, 9] },
  { size: 7, stars: 4, blocks: 5, par: [7, 12] },
];

export function knightRound(level: number, rng: Rng): Knight {
  const s = KNIGHT_SHAPES[Math.min(level, 2)];
  for (let tries = 0; tries < 300; tries++) {
    const cells = shuffle(rng, Array.from({ length: s.size * s.size }, (_, i) => i));
    const start = cells[0];
    const stars = cells.slice(1, 1 + s.stars);
    const blocks = cells.slice(1 + s.stars, 1 + s.stars + s.blocks);
    const par = knightPar(s.size, start, stars, blocks);
    if (par >= s.par[0] && par <= s.par[1]) return { size: s.size, start, stars, blocks, par };
  }
  return { size: 5, start: 0, stars: [7, 24], blocks: [], par: knightPar(5, 0, [7, 24], []) };
}

/* ───────────── Peg jumping ───────────── */

export type PegBoard = {
  kind: "line" | "triangle";
  /** Hole centres on a 0–100 grid, used for drawing. */
  holes: { x: number; y: number }[];
  /** Every possible jump as [from, over, to]. */
  jumps: [number, number, number][];
};

export function lineBoard(n: number): PegBoard {
  const holes = Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) / n) * 100, y: 50 }));
  const jumps: [number, number, number][] = [];
  for (let i = 0; i + 2 < n; i++) jumps.push([i, i + 1, i + 2], [i + 2, i + 1, i]);
  return { kind: "line", holes, jumps };
}

export function triangleBoard(rows: number): PegBoard {
  const index = (r: number, c: number) => (r * (r + 1)) / 2 + c;
  const holes: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c <= r; c++) holes.push({ x: 50 + (c - r / 2) * (100 / rows), y: ((r + 0.5) / rows) * 100 });
  const jumps: [number, number, number][] = [];
  const ok = (r: number, c: number) => r >= 0 && r < rows && c >= 0 && c <= r;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c <= r; c++)
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]]) {
        if (ok(r + 2 * dr, c + 2 * dc)) jumps.push([index(r, c), index(r + dr, c + dc), index(r + 2 * dr, c + 2 * dc)]);
      }
  return { kind: "triangle", holes, jumps };
}

/**
 * Boards of each level and the number of jumps that clears them. Easy mixes two small boards with four pegs,
 * a row of seven holes and the small triangle: the row alone has only three different puzzles.
 */
const PEG_SHAPES = [
  [{ board: () => lineBoard(7), jumps: 3 }, { board: () => triangleBoard(4), jumps: 3 }],
  [{ board: () => triangleBoard(4), jumps: 5 }],
  [{ board: () => triangleBoard(5), jumps: 9 }],
];

export const pegShapes = (level: number) => PEG_SHAPES[Math.min(level, 2)];

export const pegLegal = (board: PegBoard, pegs: boolean[]) =>
  board.jumps.filter(([f, o, t]) => pegs[f] && pegs[o] && !pegs[t]);

export function pegJump(pegs: boolean[], [f, o, t]: [number, number, number]): boolean[] {
  const next = pegs.slice();
  next[f] = false;
  next[o] = false;
  next[t] = true;
  return next;
}

export const pegCount = (pegs: boolean[]) => pegs.filter(Boolean).length;

/** The ways a board can be turned or flipped onto itself, each as the hole that every hole moves to. */
export function pegSymmetries(board: PegBoard): number[][] {
  const n = board.holes.length;
  if (board.kind === "line") return [board.holes.map((_, i) => n - 1 - i)];
  const rows = Math.round((Math.sqrt(8 * n + 1) - 1) / 2);
  const index = (r: number, c: number) => (r * (r + 1)) / 2 + c;
  const turn: number[] = [], flip: number[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c <= r; c++) {
      turn.push(index(rows - 1 - r + c, rows - 1 - r));
      flip.push(index(r, r - c));
    }
  const then = (a: number[], b: number[]) => a.map((i) => b[i]);
  const turn2 = then(turn, turn);
  return [turn, turn2, flip, then(flip, turn), then(flip, turn2)];
}

/**
 * Names a starting position. A row and its mirror image are the same puzzle, and so are a triangle and its
 * turned or flipped copies, so they share a name.
 */
export function pegKey(board: PegBoard, pegs: boolean[]): string {
  let best = pegs.map(Number).join("");
  for (const move of pegSymmetries(board)) {
    const turned: number[] = [];
    pegs.forEach((p, i) => { turned[move[i]] = Number(p); });
    const k = turned.join("");
    if (k < best) best = k;
  }
  return board.kind + ":" + best;
}

/** True when some sequence of jumps ends with more than one peg and no jump left: the board needs planning. */
export function pegCanStick(board: PegBoard, pegs: boolean[]): boolean {
  if (pegCount(pegs) <= 1) return false;
  const legal = pegLegal(board, pegs);
  return !legal.length || legal.some((j) => pegCanStick(board, pegJump(pegs, j)));
}

/**
 * Built backwards from a single peg, so it can always be cleared down to one peg. On the two small levels
 * a board on which every order of jumps works is dealt again: there would be nothing to plan.
 */
export function pegRound(level: number, rng: Rng): { board: PegBoard; pegs: boolean[]; solution: [number, number, number][] } {
  for (let tries = 0; tries < 200; tries++) {
    const shape = pick(rng, pegShapes(level));
    const board = shape.board();
    let pegs = board.holes.map(() => false);
    pegs[int(rng, 0, board.holes.length - 1)] = true;
    const back: [number, number, number][] = [];
    for (let k = 0; k < shape.jumps; k++) {
      const options = board.jumps.filter(([f, o, t]) => pegs[t] && !pegs[f] && !pegs[o]);
      if (!options.length) break;
      const j = pick(rng, options);
      pegs = pegs.slice();
      pegs[j[2]] = false;
      pegs[j[0]] = true;
      pegs[j[1]] = true;
      back.push(j);
    }
    if (back.length === shape.jumps && (shape.jumps > 5 || pegCanStick(board, pegs))) return { board, pegs, solution: back.reverse() };
  }
  throw new Error("peg board");
}

/* ───────────── Number path ───────────── */

export type PathBoard = { size: number; cells: number[]; target: number; solution: number[] };

export const pathShape = (level: number) =>
  [{ size: 3, max: 5 }, { size: 4, max: 9 }, { size: 5, max: 9 }][Math.min(level, 2)];

/** Sums of every right/down path from the top-left corner to the bottom-right one. */
export function pathSums(size: number, cells: number[]): number[] {
  const out: number[] = [];
  const go = (i: number, sum: number) => {
    const s = sum + cells[i];
    if (i === size * size - 1) { out.push(s); return; }
    if (i % size < size - 1) go(i + 1, s);
    if (i < size * (size - 1)) go(i + size, s);
  };
  go(0, 0);
  return out;
}

export function pathRound(level: number, rng: Rng): PathBoard {
  const { size, max } = pathShape(level);
  for (let tries = 0; tries < 200; tries++) {
    const cells = Array.from({ length: size * size }, () => int(rng, 1, max));
    const steps = shuffle(rng, [...Array(size - 1).fill(1), ...Array(size - 1).fill(size)]);
    const solution = [0];
    for (const s of steps) solution.push(solution[solution.length - 1] + s);
    const target = solution.reduce((t, i) => t + cells[i], 0);
    const sums = pathSums(size, cells);
    const hits = sums.filter((s) => s === target).length;
    if (hits <= Math.max(1, Math.floor(sums.length / 4))) return { size, cells, target, solution };
  }
  const cells = [1, 3, 2, 4, 2, 1, 5, 4, 3];
  return { size: 3, cells, target: 14, solution: [0, 3, 6, 7, 8] };
}

/** Cells the walker may step to next: one to the right or one down. */
export function pathNext(size: number, at: number): number[] {
  const out: number[] = [];
  if (at % size < size - 1) out.push(at + 1);
  if (at < size * (size - 1)) out.push(at + size);
  return out;
}

/* ───────────── Map colouring ───────────── */

export type MapBoard = { w: number; h: number; cells: number[]; regions: number; colors: number; edges: [number, number][] };

export const mapShape = (level: number) =>
  [{ w: 5, h: 4, regions: 6 }, { w: 6, h: 5, regions: 8 }, { w: 7, h: 6, regions: 11 }][Math.min(level, 2)];

export function mapEdges(w: number, h: number, cells: number[]): [number, number][] {
  const set = new Set<string>();
  for (let i = 0; i < w * h; i++) {
    const right = i % w < w - 1 ? i + 1 : -1, down = i + w < w * h ? i + w : -1;
    for (const j of [right, down]) {
      if (j < 0 || cells[i] === cells[j]) continue;
      const a = Math.min(cells[i], cells[j]), b = Math.max(cells[i], cells[j]);
      set.add(a + "," + b);
    }
  }
  return [...set].map((s) => s.split(",").map(Number) as [number, number]);
}

/** A colouring with k colours, or null. */
export function colorMap(regions: number, edges: [number, number][], k: number): number[] | null {
  const color = Array(regions).fill(-1);
  const nb = Array.from({ length: regions }, () => [] as number[]);
  for (const [a, b] of edges) { nb[a].push(b); nb[b].push(a); }
  const order = nb.map((n, i) => [n.length, i]).sort((x, y) => y[0] - x[0]).map(([, i]) => i);
  const go = (t: number): boolean => {
    if (t === regions) return true;
    const r = order[t];
    for (let c = 0; c < k; c++) {
      if (nb[r].some((o) => color[o] === c)) continue;
      color[r] = c;
      if (go(t + 1)) return true;
    }
    color[r] = -1;
    return false;
  };
  return go(0) ? color : null;
}

/** Random contiguous regions grown from seeds; needs exactly three colours. */
export function mapRound(level: number, rng: Rng): MapBoard {
  const { w, h, regions } = mapShape(level);
  for (let tries = 0; tries < 300; tries++) {
    const cells = Array(w * h).fill(-1);
    const seeds = shuffle(rng, Array.from({ length: w * h }, (_, i) => i)).slice(0, regions);
    seeds.forEach((s, i) => (cells[s] = i));
    let frontier = seeds.slice();
    while (frontier.length) {
      const k = int(rng, 0, frontier.length - 1);
      const i = frontier[k];
      const nb = [i - w, i + w, i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1].filter((j) => j >= 0 && j < w * h && cells[j] < 0);
      if (!nb.length) { frontier = frontier.filter((_, x) => x !== k); continue; }
      const j = pick(rng, nb);
      cells[j] = cells[i];
      frontier.push(j);
    }
    const edges = mapEdges(w, h, cells);
    if (colorMap(regions, edges, 3) && !colorMap(regions, edges, 2)) return { w, h, cells, regions, colors: 3, edges };
  }
  throw new Error("map board");
}

/** Neighbouring regions that already have this colour. */
export const mapClash = (edges: [number, number][], paint: number[], region: number, color: number) =>
  edges.filter(([a, b]) => a === region || b === region).map(([a, b]) => (a === region ? b : a)).filter((o) => paint[o] === color);

/** True when every colour is already used by a neighbour, so the region cannot be painted until a neighbour changes. */
export const mapStuck = (m: MapBoard, paint: number[], region: number) =>
  Array.from({ length: m.colors }, (_, c) => c).every((c) => mapClash(m.edges, paint, region, c).length > 0);

export const mapDone = (m: MapBoard, paint: number[]) =>
  paint.length === m.regions && paint.every((c) => c >= 0) && m.edges.every(([a, b]) => paint[a] !== paint[b]);
