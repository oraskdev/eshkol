// Board logic for the light grid, sliding tiles, maze and ring tower games.
import { int, type Rng } from "./rng";

/**
 * Moves allowed on one puzzle board before it has to be started again (which costs a heart).
 * Three times the shortest solution, and never fewer than six spare moves: only aimless play runs out.
 */
export const moveBudget = (par: number) => Math.max(par * 3, par + 6);

/**
 * Draws boards until one comes up that this run has not seen, and remembers it. `key` names a board.
 * When the pool is exhausted the last draw is returned, so the game never hangs.
 */
export function unseen<T>(make: () => T, key: (board: T) => string, used: Set<string>, tries = 60): T {
  let board = make();
  for (let i = 0; i < tries && used.has(key(board)); i++) board = make();
  used.add(key(board));
  return board;
}

/* ---------- Lights: pressing a cell flips it and its four neighbours. ---------- */
export function pressLight(board: readonly boolean[], size: number, i: number): boolean[] {
  const next = board.slice();
  const r = Math.floor(i / size), c = i % size;
  for (const [dr, dc] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < size && cc >= 0 && cc < size) next[rr * size + cc] = !next[rr * size + cc];
  }
  return next;
}
export const lightsSize = (level: number) => [3, 4, 5][Math.min(level, 2)];
/** Number of presses that built the puzzle: also the par for three stars. */
export const lightsPresses = (level: number) => [3, 5, 7][Math.min(level, 2)];
/** Every board is built from an all-dark board by pressing distinct cells, so it is always solvable. */
export function scrambleLights(size: number, presses: number, rng: Rng): { board: boolean[]; solution: number[] } {
  for (let tries = 0; tries < 50; tries++) {
    const cells = new Set<number>();
    while (cells.size < presses) cells.add(int(rng, 0, size * size - 1));
    let board = Array<boolean>(size * size).fill(false);
    for (const c of cells) board = pressLight(board, size, c);
    if (board.some(Boolean)) return { board, solution: [...cells] };
  }
  return { board: pressLight(Array(size * size).fill(false), size, 0), solution: [0] };
}
export const allDark = (board: readonly boolean[]) => board.every((b) => !b);
/** Presses allowed on one board: four times the par, because this puzzle is explored by trying. Random pressing still runs out. */
export const lightsBudget = (level: number) => lightsPresses(level) * 4;
/** A bigger board is worth more: 60, 80 and 100 points at par, five fewer for each extra press. */
export const lightsPoints = (size: number, moves: number, par: number) => Math.max(size * 5, size * 20 - Math.max(0, moves - par) * 5);

/* ---------- Sliding tiles: 0 is the gap. ---------- */
export const slidingSize = (level: number) => [3, 3, 4][Math.min(level, 2)];
export const slidingShuffle = (level: number) => [10, 24, 36][Math.min(level, 2)];
/** Slides allowed on one board. Far more than a careful solver needs, far fewer than random sliding takes. */
export const slidingBudget = (level: number) => [60, 140, 300][Math.min(level, 2)];
export const solvedTiles = (size: number) => Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));
export function neighbours(size: number, i: number) {
  const r = Math.floor(i / size), c = i % size;
  const out: number[] = [];
  if (r > 0) out.push(i - size);
  if (r < size - 1) out.push(i + size);
  if (c > 0) out.push(i - 1);
  if (c < size - 1) out.push(i + 1);
  return out;
}
/** Moves the tile at `i` into the gap when they touch; otherwise returns null. */
export function slideTile(tiles: readonly number[], size: number, i: number): number[] | null {
  const gap = tiles.indexOf(0);
  if (!neighbours(size, gap).includes(i)) return null;
  const next = tiles.slice();
  [next[gap], next[i]] = [next[i], next[gap]];
  return next;
}
/** Shuffles by legal moves only, never undoing the previous one, so the board is always solvable. */
export function shuffleTiles(size: number, moves: number, rng: Rng): number[] {
  let tiles = solvedTiles(size);
  let prev = -1;
  for (let m = 0; m < moves; m++) {
    const gap = tiles.indexOf(0);
    const options = neighbours(size, gap).filter((n) => n !== prev);
    const pickIdx = options[int(rng, 0, options.length - 1)];
    tiles = slideTile(tiles, size, pickIdx)!;
    prev = gap;
  }
  if (isSolved(tiles)) return shuffleTiles(size, moves + 1, rng);
  return tiles;
}
export const isSolved = (tiles: readonly number[]) => tiles.every((t, i) => t === (i + 1) % tiles.length);

/* ---------- Maze: perfect maze (one path between any two cells). ---------- */
export type Maze = { w: number; h: number; /** walls[i] = [top, right, bottom, left] */ walls: boolean[][] };
/** Each maze in a level is one cell wider and taller than the one before it. `round` is 0, 1 or 2; left out, it is the last and largest. */
export const mazeSize = (level: number, round = 2) => [5, 7, 9][Math.min(level, 2)] + Math.max(0, Math.min(round, 2));
export function makeMaze(w: number, h: number, rng: Rng): Maze {
  const walls = Array.from({ length: w * h }, () => [true, true, true, true]);
  const seen = new Set<number>([0]);
  const stack = [0];
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const x = cur % w, y = Math.floor(cur / w);
    const options: [number, number, number][] = [];
    if (y > 0 && !seen.has(cur - w)) options.push([cur - w, 0, 2]);
    if (x < w - 1 && !seen.has(cur + 1)) options.push([cur + 1, 1, 3]);
    if (y < h - 1 && !seen.has(cur + w)) options.push([cur + w, 2, 0]);
    if (x > 0 && !seen.has(cur - 1)) options.push([cur - 1, 3, 1]);
    if (!options.length) { stack.pop(); continue; }
    const [next, side, back] = options[int(rng, 0, options.length - 1)];
    walls[cur][side] = false;
    walls[next][back] = false;
    seen.add(next);
    stack.push(next);
  }
  return { w, h, walls };
}
const SIDE = { up: 0, right: 1, down: 2, left: 3 } as const;
export type Step = keyof typeof SIDE;
/** The cell reached by stepping from `cell`, or the same cell when a wall blocks the way. */
export function mazeStep(m: Maze, cell: number, dir: Step): number {
  if (m.walls[cell][SIDE[dir]]) return cell;
  return cell + (dir === "up" ? -m.w : dir === "down" ? m.w : dir === "right" ? 1 : -1);
}
/** Shortest path length between two cells (breadth-first search). */
export function mazeDistance(m: Maze, from: number, to: number): number {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const c = queue.shift()!;
    if (c === to) return dist.get(c)!;
    for (const d of ["up", "right", "down", "left"] as Step[]) {
      const n = mazeStep(m, c, d);
      if (!dist.has(n)) { dist.set(n, dist.get(c)! + 1); queue.push(n); }
    }
  }
  return -1;
}
/** Coins on cells away from the start and the exit. */
export function mazeCoins(m: Maze, count: number, rng: Rng): number[] {
  const out = new Set<number>();
  const last = m.w * m.h - 1;
  let guard = 0;
  while (out.size < count && guard++ < 500) {
    const c = int(rng, 1, last - 1);
    if (mazeDistance(m, 0, c) > 2) out.add(c);
  }
  return [...out];
}
/** Time for one maze grows with its size: 45 seconds for 5×5 up to 81 for 11×11. */
export const mazeSeconds = (level: number, round = 2) => 15 + mazeSize(level, round) * 6;

/* ---------- Ring tower: pegs hold ring sizes bottom to top. ---------- */
export const towerRings = (level: number) => [3, 4, 5][Math.min(level, 2)];
export const startTower = (rings: number): number[][] => [Array.from({ length: rings }, (_, i) => rings - i), [], []];
export function moveRing(pegs: readonly number[][], from: number, to: number): number[][] | null {
  const src = pegs[from], dst = pegs[to];
  if (from === to || !src.length) return null;
  const ring = src[src.length - 1];
  if (dst.length && dst[dst.length - 1] < ring) return null;
  return pegs.map((p, i) => (i === from ? p.slice(0, -1) : i === to ? [...p, ring] : p.slice()));
}
export const towerDone = (pegs: readonly number[][], rings: number) => pegs[2].length === rings;
export const towerBest = (rings: number) => 2 ** rings - 1;
