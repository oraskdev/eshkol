// Fixes for the puzzle games of group D: losing conditions, no repeats inside a run, bigger variety,
// boards that grow, and the texts shown after a mistake.
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameApi, GameDef } from "../src/components/games/engine/types";
import { int, pick, seeded } from "../src/lib/games/rng";
import {
  allDark, isSolved, lightsBudget, lightsPoints, lightsPresses, lightsSize, makeMaze, mazeDistance, mazeSeconds, mazeSize,
  moveBudget, neighbours, pressLight, scrambleLights, shuffleTiles, slideTile, slidingBudget, slidingShuffle, slidingSize, unseen,
} from "../src/lib/games/grids";
import {
  knightRound, knightTargets, lineBoard, mapClash, mapRound, mapStuck, pathRound, pathSums, pegCanStick, pegCount, pegJump, pegKey, pegLegal,
  pegRound, pegShapes, pegSymmetries, queensRound, triangleBoard,
} from "../src/lib/games/boards";
import {
  bridgeRound, JUG_PAR, jugApply, jugDistances, jugKey, jugMoves, jugNoop, jugRound, makeRiver, riverPool, riverRound, type JugMove,
} from "../src/lib/games/crossings";
import {
  carsHome, edgeHeading, isSorted, isValidOrder, MIXED_WALKS, outlineClockwise, outlineKey, projectBag, PROJECTS, projectsFor,
  REGULAR_WALKS, robotFault, robotRound, robotWon, runRobot, sortBudget, sortPar, sortPoints, sortRound, sortShape, swapCars, taskReady,
  TURN_CHOICES, turtleRound, type Cmd, type Outline, type Robot,
} from "../src/lib/games/code-puzzles";

const levels = [0, 1, 2];
const seeds = Array.from({ length: 100 }, (_, i) => i + 1);

describe("shared puzzle rules", () => {
  it("gives a generous move budget: three times par and at least six spare moves", () => {
    expect(moveBudget(3)).toBe(9);
    expect(moveBudget(1)).toBe(7);
    expect(moveBudget(31)).toBe(93);
    for (let par = 1; par <= 40; par++) expect(moveBudget(par) - par).toBeGreaterThanOrEqual(6);
  });
  it("never deals the same board twice in a run until the pool is used up", () => {
    const rng = seeded(7);
    const used = new Set<string>();
    const drawn = Array.from({ length: 6 }, () => unseen(() => int(rng, 1, 6), String, used));
    expect(new Set(drawn).size).toBe(6);
    // The pool is exhausted now: the helper still returns a board instead of looping for ever.
    expect(unseen(() => int(rng, 1, 6), String, used)).toBeGreaterThanOrEqual(1);
  });
});

describe("maze fixes", () => {
  it("makes every maze in a level one size bigger than the one before, with more time", () => {
    for (const level of levels) {
      const sizes = [0, 1, 2].map((r) => mazeSize(level, r));
      expect(sizes[1]).toBe(sizes[0] + 1);
      expect(sizes[2]).toBe(sizes[1] + 1);
      expect(mazeSeconds(level, 1)).toBeGreaterThan(mazeSeconds(level, 0));
      expect(mazeSeconds(level, 2)).toBeGreaterThan(mazeSeconds(level, 1));
      if (level > 0) expect(sizes[0]).toBeGreaterThanOrEqual(mazeSize(level - 1, 1));
    }
    expect([0, 1, 2].map((r) => mazeSize(0, r))).toEqual([5, 6, 7]);
    expect(mazeSize(2, 2)).toBe(11);
  });
  it("keeps every size solvable in well under the time for a step a second", () => {
    for (const level of levels)
      for (const round of [0, 1, 2])
        for (const s of seeds.slice(0, 15)) {
          const n = mazeSize(level, round);
          const m = makeMaze(n, n, seeded(s));
          const d = mazeDistance(m, 0, n * n - 1);
          expect(d).toBeGreaterThan(0);
          expect(d).toBeLessThan(mazeSeconds(level, round) * 2);
        }
  });
});

describe("lights-out fixes", () => {
  it("pays more for a bigger board and less for extra presses", () => {
    expect(lightsPoints(3, 3, 3)).toBe(60);
    expect(lightsPoints(4, 5, 5)).toBe(80);
    expect(lightsPoints(5, 7, 7)).toBe(100);
    expect(lightsPoints(5, 9, 7)).toBe(90);
    expect(lightsPoints(3, 40, 3)).toBe(15);
  });
  it("cannot be won by pressing at random inside the press budget", () => {
    for (const level of levels) {
      expect(lightsBudget(level)).toBeGreaterThanOrEqual(lightsPresses(level) * 3);
      let won = 0;
      for (const s of seeds) {
        const rng = seeded(s);
        const size = lightsSize(level);
        let b = scrambleLights(size, lightsPresses(level), rng).board;
        for (let m = 0; m < lightsBudget(level); m++) {
          b = pressLight(b, size, int(rng, 0, size * size - 1));
          if (allDark(b)) { won++; break; }
        }
      }
      expect(won).toBeLessThan(12);
    }
  });
});

describe("sliding-tiles fixes", () => {
  it("has a slide budget that a careful solver never needs and random sliding does not beat", () => {
    for (const level of levels) {
      expect(slidingBudget(level)).toBeGreaterThanOrEqual(slidingShuffle(level) * 5);
      let won = 0;
      for (const s of seeds) {
        const rng = seeded(s);
        const size = slidingSize(level);
        let t = shuffleTiles(size, slidingShuffle(level), rng);
        for (let m = 0; m < slidingBudget(level); m++) {
          t = slideTile(t, size, pick(rng, neighbours(size, t.indexOf(0))))!;
          if (isSolved(t)) { won++; break; }
        }
      }
      expect(won).toBeLessThan(5);
    }
  });
});

describe("sort-network fixes", () => {
  it("uses four, five and six cars so every car is a finger target, with two-digit numbers on hard", () => {
    expect(levels.map((l) => sortShape(l).cars)).toEqual([4, 5, 6]);
    for (const s of seeds) {
      for (const level of levels) expect(sortRound(level, seeded(s))).toHaveLength(sortShape(level).cars);
      for (const v of sortRound(2, seeded(s))) expect(v).toBeGreaterThanOrEqual(10);
    }
  });
  it("swaps any two cars, and tells a helpful swap from a wasted one and from one that only spoils", () => {
    // 3 1 4 2 is one cycle of four: every first swap helps, also between cars that are far apart.
    const far = swapCars([3, 1, 4, 2], 0, 2);
    expect(far).toEqual({ cars: [4, 1, 3, 2], idle: false, wasted: false });
    expect(sortPar(far.cars)).toBe(sortPar([3, 1, 4, 2]) - 1);
    // 2 1 4 3 is two pairs: swapping across the pairs costs a move.
    const across = swapCars([2, 1, 4, 3], 0, 3);
    expect(across).toEqual({ cars: [3, 1, 4, 2], idle: false, wasted: true });
    expect(sortPar(across.cars)).toBe(sortPar([2, 1, 4, 3]) + 1);
    // 1 and 2 already stand in their final places.
    expect(carsHome([1, 2, 4, 3])).toEqual([true, true, false, false]);
    expect(swapCars([1, 2, 4, 3], 0, 1)).toEqual({ cars: [2, 1, 4, 3], idle: true, wasted: true });
    expect(swapCars([1, 2, 4, 3], 1, 2).idle).toBe(false);
    expect(swapCars([1, 2, 4, 3], 2, 3)).toEqual({ cars: [1, 2, 3, 4], idle: false, wasted: false });
  });
  it("scores against the fewest swaps of any two cars, found by a breadth-first search on every level", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const cars = sortRound(level, seeded(s));
        const seen = new Set([cars.join()]);
        let layer = [cars], depth = 0;
        while (!layer.some(isSorted)) {
          const next: number[][] = [];
          for (const a of layer)
            for (let i = 0; i < a.length; i++)
              for (let j = i + 1; j < a.length; j++) {
                const b = swapCars(a, i, j).cars;
                if (!seen.has(b.join())) { seen.add(b.join()); next.push(b); }
              }
          layer = next;
          depth++;
        }
        expect(sortPar(cars)).toBe(depth);
        const [lo, hi] = sortShape(level).par;
        expect(depth).toBeGreaterThanOrEqual(lo);
        expect(depth).toBeLessThanOrEqual(hi);
      }
    expect(levels.map((l) => sortShape(l).par)).toEqual([[2, 3], [3, 4], [4, 5]]);
    expect(sortPoints(5, 5)).toBe(50);
    expect(sortPoints(7, 5)).toBe(34);
    expect(sortPoints(30, 5)).toBe(20);
  });
  it("makes planning matter: careless swapping rarely sorts a train inside its budget", () => {
    // The old neighbour swaps always finished in exactly par moves, whatever reversed pair was picked.
    for (const level of levels) {
      let atPar = 0, lost = 0;
      for (const s of seeds) {
        const rng = seeded(s * 7 + level);
        const cars = sortRound(level, rng);
        const par = sortPar(cars), budget = sortBudget(par);
        let a = cars, moves = 0;
        for (;;) {
          const home = carsHome(a);
          let i = 0, j = 0;
          do { i = int(rng, 0, a.length - 1); j = int(rng, 0, a.length - 1); } while (i === j || (home[i] && home[j]));
          a = swapCars(a, i, j).cars;
          moves++;
          if (isSorted(a)) { if (moves === par) atPar++; break; }
          if (moves + sortPar(a) > budget) { lost++; break; }
        }
      }
      expect(atPar).toBeLessThan(20);
      expect(lost).toBeGreaterThan(60);
    }
  });
  it("gives a budget of par + 3: one wasted swap can still be repaired, a second one cannot", () => {
    expect(sortBudget(4)).toBe(7);
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const cars = sortRound(level, seeded(s));
        const par = sortPar(cars);
        // Every swap moves the train exactly one swap closer or one swap further.
        for (let i = 0; i < cars.length; i++)
          for (let j = i + 1; j < cars.length; j++) {
            const r = swapCars(cars, i, j);
            expect(Math.abs(sortPar(r.cars) - par)).toBe(1);
            expect(r.wasted).toBe(sortPar(r.cars) > par);
            if (r.wasted) {
              expect(1 + sortPar(r.cars)).toBeLessThanOrEqual(sortBudget(par)); // one wasted swap: par + 2 in all
              const again = swapCars(r.cars, i, j); // undoing it is a helpful swap
              expect(again.wasted).toBe(false);
            }
          }
        expect(par + 4).toBeGreaterThan(sortBudget(par)); // two wasted swaps: par + 4 in all
      }
  });
  it("deals different trains on easy, each with at least two swaps to plan", () => {
    const starts = new Set<string>();
    for (const s of seeds) {
      const cars = sortRound(0, seeded(s));
      expect(sortPar(cars)).toBeGreaterThanOrEqual(2);
      expect(carsHome(cars).filter(Boolean).length).toBeLessThanOrEqual(1);
      starts.add(cars.join());
    }
    expect(starts.size).toBeGreaterThanOrEqual(80);
  });
});

describe("robot-program fixes", () => {
  it("never needs more than fourteen slots, so the program fits two rows of seven on a phone", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 40)) {
        const b = robotRound(level, seeded(s));
        expect(b.limit).toBeLessThanOrEqual(14);
        expect(b.limit).toBeGreaterThan(b.par);
      }
    expect(robotRound(2, seeded(3)).batteries).toHaveLength(2);
  });
  it("says what went wrong in a failed run", () => {
    const b: Robot = { size: 3, walls: [1], start: 0, dir: 1, goal: 8, batteries: [3], par: 5, limit: 8 };
    expect(robotFault(b, ["F"])).toBe("בום! בפקודה 1 הרובוט נתקע בקיר");
    expect(robotFault(b, ["R", "F", "F", "F"])).toBe("בום! בפקודה 4 הרובוט נתקע בקיר");
    expect(robotFault(b, ["R", "F"])).toBe("התוכנית נגמרה והרובוט עוד לא על הדגל");
    const win: Cmd[] = ["R", "F", "F", "L", "F", "F"];
    expect(robotWon(b, runRobot(b, win).frames.at(-1)!)).toBe(true);
    expect(robotFault(b, win)).toBe("");
    // Reaching the flag without the battery is not a win, and the text says why.
    const noBattery: Robot = { ...b, walls: [], batteries: [2] };
    expect(robotFault(noBattery, ["R", "F", "F", "L", "F", "F"])).toBe("הרובוט לא אסף סוללה אחת");
  });
});

/** The turn (0–359, right turns positive) the turtle makes at each corner when it walks the outline forwards. */
const turnsOf = (o: Outline) => o.points.map((_, i) => {
  const n = o.points.length;
  return Math.round((((edgeHeading(o, (i + 1) % n) - edgeHeading(o, i)) % 360) + 360) % 360);
});

describe("turtle-polygon fixes", () => {
  it("needs left turns for flipped shapes and right turns for the others on the grid levels", () => {
    for (const s of seeds.slice(0, 40)) {
      const right = turtleRound(0, seeded(s), { flip: false });
      const left = turtleRound(0, seeded(s), { flip: true });
      expect(outlineClockwise(right)).toBe(true);
      expect(outlineClockwise(left)).toBe(false);
      expect(turnsOf(right).filter((t) => t !== 0).every((t) => t === 90)).toBe(true);
      expect(turnsOf(left).filter((t) => t !== 0).every((t) => t === 270)).toBe(true);
      expect(left.par).toBe(right.par);
      expect(left.points[0]).toEqual([0, 0]);
    }
    const flips = seeds.map((s) => outlineClockwise(turtleRound(0, seeded(s))));
    expect(flips.filter(Boolean).length).toBeGreaterThan(25);
    expect(flips.filter((f) => !f).length).toBeGreaterThan(25);
  });
  it("offers nine different easy rectangles, and a rectangle walked the other way is not a new one", () => {
    expect(new Set(seeds.map((s) => outlineKey(turtleRound(0, seeded(s))))).size).toBe(9);
    for (const s of seeds.slice(0, 20)) expect(outlineKey(turtleRound(0, seeded(s), { flip: true }))).toBe(outlineKey(turtleRound(0, seeded(s), { flip: false })));
    expect(new Set(seeds.map((s) => outlineKey(turtleRound(1, seeded(s))))).size).toBeGreaterThanOrEqual(20);
    for (const s of seeds.slice(0, 20)) {
      const rng = seeded(s), used = new Set<string>();
      const run = [0, 1, 2].map(() => outlineKey(unseen(() => turtleRound(0, rng), outlineKey, used)));
      expect(new Set(run).size).toBe(3);
    }
  });
  it("mixes the turn angles on the hardest level after a regular warm-up", () => {
    for (const s of seeds) {
      const first = turtleRound(2, seeded(s), { round: 0 });
      expect(new Set(turnsOf(first)).size).toBe(1);
      for (const round of [1, 2]) {
        const o = turtleRound(2, seeded(s), { round });
        const turns = turnsOf(o);
        expect(new Set(turns).size).toBeGreaterThanOrEqual(2);
        for (const t of turns) expect(TURN_CHOICES).toContain(t);
        // One button for every corner but the first, one step for every side.
        expect(o.par).toBe(o.points.length * 2 - 1);
      }
    }
  });
  it("draws closed shapes: walking every side with its turn comes back to the start", () => {
    for (const w of [...REGULAR_WALKS, ...MIXED_WALKS]) {
      let x = 0, y = 0, heading = 0;
      for (const [len, turn] of w.sides) {
        x += Math.cos((heading * Math.PI) / 180) * len;
        y += Math.sin((heading * Math.PI) / 180) * len;
        heading += turn;
        expect(TURN_CHOICES).toContain(turn);
      }
      expect(Math.hypot(x, y)).toBeLessThan(1e-9);
      expect(heading).toBe(360);
    }
    expect(new Set(MIXED_WALKS.map((w) => w.name)).size).toBe(MIXED_WALKS.length);
    expect(MIXED_WALKS.length).toBeGreaterThanOrEqual(5);
  });
});

describe("topological-order fixes", () => {
  it("has many large projects for the hardest level and unique project names", () => {
    expect(projectsFor(2).length).toBeGreaterThanOrEqual(9);
    for (const p of projectsFor(2)) expect(p.tasks.length).toBeGreaterThanOrEqual(7);
    for (const p of projectsFor(0)) expect(p.tasks.length).toBeLessThanOrEqual(6);
    expect(new Set(PROJECTS.map((p) => p.name)).size).toBe(PROJECTS.length);
  });
  it("deals a whole level without repeating a project", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const bag = projectBag(level, seeded(s));
        expect(bag).toHaveLength(projectsFor(level).length);
        expect(new Set(bag.map((p) => p.name)).size).toBe(bag.length);
        expect(bag.length).toBeGreaterThanOrEqual(3);
      }
    const first = new Set(seeds.map((s) => projectBag(2, seeded(s)).at(-1)!.name));
    expect(first.size).toBeGreaterThanOrEqual(6);
  });
  it("makes every project a real decision: some task is not ready at the start, and an order exists", () => {
    for (const p of PROJECTS) {
      expect(p.tasks.some((_, i) => !taskReady(p, [], i))).toBe(true);
      const order: number[] = [];
      while (order.length < p.tasks.length) {
        const i = p.tasks.findIndex((_, j) => taskReady(p, order, j));
        expect(i).toBeGreaterThanOrEqual(0);
        order.push(i);
      }
      expect(isValidOrder(p, order)).toBe(true);
      for (const need of p.needs) for (const n of need) expect(n).toBeLessThan(p.tasks.length);
    }
  });
});

describe("river-crossing fixes", () => {
  it("makes the two easy rivers different puzzles: one pair of rivals, then the classic chain", () => {
    for (const s of seeds.slice(0, 40)) {
      const first = riverRound(0, seeded(s), 0), second = riverRound(0, seeded(s), 1);
      expect([first.cast.length, first.seats, first.dangers.length, first.par]).toEqual([3, 1, 1, 5]);
      expect([second.cast.length, second.seats, second.dangers.length, second.par]).toEqual([3, 1, 2, 7]);
    }
  });
  it("makes the two medium rivers different puzzles too, and never deals the three-crossing giveaway", () => {
    for (const s of seeds.slice(0, 40)) {
      const first = riverRound(1, seeded(s), 0), second = riverRound(1, seeded(s), 1);
      expect([first.cast.length, first.seats, first.par]).toEqual([4, 2, 5]);
      expect([second.cast.length, second.seats, second.par]).toEqual([4, 1, 9]);
      expect(riverRound(1, seeded(s)).par).toBe(5);
      expect(riverRound(2, seeded(s)).par).toBeGreaterThanOrEqual(7);
    }
    expect(riverPool(4, 1, 2, 9).length).toBeGreaterThanOrEqual(20);
    expect(riverPool(5, 2, 4, 7).length).toBeGreaterThanOrEqual(8);
    for (const cast of riverPool(5, 2, 4, 7)) expect(makeRiver(cast, 2).par).toBeGreaterThanOrEqual(7);
  });
});

describe("water-jugs fixes", () => {
  it("never deals an easy board that takes fewer than four moves, and has many easy boards", () => {
    const keys = new Set<string>();
    for (const s of seeds) {
      const j = jugRound(0, seeded(s));
      expect(j.par).toBeGreaterThanOrEqual(4);
      expect(j.par).toBeLessThanOrEqual(6);
      expect(jugDistances(j.caps).get(j.target)).toBe(j.par);
      keys.add(jugKey(j));
    }
    expect(keys.size).toBeGreaterThanOrEqual(8);
    const rng = seeded(11), used = new Set<string>();
    const run = [0, 1, 2].map(() => jugKey(unseen(() => jugRound(0, rng), jugKey, used)));
    expect(new Set(run).size).toBe(3);
  });
  it("makes every level longer than the one before it, checked with the solver", () => {
    const pars = levels.map((level) => {
      const keys = new Set<string>(), found: number[] = [];
      for (const s of seeds) {
        const j = jugRound(level, seeded(s));
        expect(j.caps).toHaveLength(level === 2 ? 3 : 2);
        expect(jugDistances(j.caps).get(j.target)).toBe(j.par); // the fewest moves, by breadth-first search
        expect(j.par).toBeGreaterThanOrEqual(JUG_PAR[level][0]);
        expect(j.par).toBeLessThanOrEqual(JUG_PAR[level][1]);
        keys.add(jugKey(j));
        found.push(j.par);
      }
      expect(keys.size).toBeGreaterThanOrEqual(8);
      return { min: Math.min(...found), max: Math.max(...found) };
    });
    expect(pars[0]).toEqual({ min: 4, max: 6 });
    expect(pars[1].min).toBeGreaterThan(pars[0].max); // the old medium level dealt boards of 4 moves
    expect(pars[2].min).toBeGreaterThan(pars[1].max); // the old hard level dealt boards of 5 moves
    expect(pars[2].min).toBeGreaterThanOrEqual(9);
    for (const level of levels) {
      const rng = seeded(5 + level), used = new Set<string>();
      const run = [0, 1, 2].map(() => jugKey(unseen(() => jugRound(level, rng), jugKey, used)));
      expect(new Set(run).size).toBe(3);
    }
  });
  it("explains a move that changes nothing, and only such a move", () => {
    expect(jugNoop([3, 5], [3, 0], { kind: "fill", jug: 0 })).toBe("הכלי הזה כבר מלא עד הסוף");
    expect(jugNoop([3, 5], [0, 2], { kind: "empty", jug: 0 })).toBe("הכלי הזה כבר ריק");
    expect(jugNoop([3, 5], [0, 2], { kind: "pour", from: 0, to: 1 })).toMatch(/ריק/);
    expect(jugNoop([3, 5], [2, 5], { kind: "pour", from: 0, to: 1 })).toMatch(/מלא/);
    const caps = [3, 5];
    for (let a = 0; a <= 3; a++)
      for (let b = 0; b <= 5; b++)
        for (const m of jugMoves(2) as JugMove[]) {
          const same = jugApply(caps, [a, b], m).join() === [a, b].join();
          expect(jugNoop(caps, [a, b], m) !== null).toBe(same);
        }
  });
});

describe("peg-jump fixes", () => {
  it("treats a row and its mirror image, and a triangle and its turned copies, as one puzzle", () => {
    const b = lineBoard(7);
    const pegs = [true, true, false, false, true, true, false];
    expect(pegKey(b, pegs)).toBe(pegKey(b, pegs.slice().reverse()));
    for (const rows of [4, 5]) {
      const t = triangleBoard(rows);
      const jumps = new Set(t.jumps.map((j) => j.join()));
      const moves = pegSymmetries(t);
      expect(moves).toHaveLength(5);
      for (const move of moves) {
        expect([...move].sort((x, y) => x - y)).toEqual(t.holes.map((_, i) => i)); // every hole goes to one hole
        for (const j of t.jumps) expect(jumps.has(j.map((h) => move[h]).join())).toBe(true); // jumps stay jumps
      }
      // The top corner alone, the bottom-left corner alone and the bottom-right corner alone are one puzzle.
      const only = (hole: number) => t.holes.map((_, i) => i === hole);
      expect(pegKey(t, only(0))).toBe(pegKey(t, only(t.holes.length - 1)));
      expect(pegKey(t, only(0))).toBe(pegKey(t, only(t.holes.length - rows)));
      expect(pegKey(t, only(0))).not.toBe(pegKey(t, only(1)));
    }
  });
  it("has at least six different easy boards, so runs differ, and no board twice in a run", () => {
    expect(pegShapes(0).map((s) => s.board().kind)).toEqual(["line", "triangle"]);
    const keys = new Set(seeds.map((s) => { const g = pegRound(0, seeded(s)); return pegKey(g.board, g.pegs); }));
    expect(keys.size).toBeGreaterThanOrEqual(6);
    const runs = new Set<string>();
    for (const s of seeds.slice(0, 30)) {
      const rng = seeded(s), used = new Set<string>();
      const run = [0, 1, 2].map(() => { const g = unseen(() => pegRound(0, rng), (r) => pegKey(r.board, r.pegs), used); return pegKey(g.board, g.pegs); });
      expect(new Set(run).size).toBe(3);
      runs.add(run.slice().sort().join("|"));
    }
    expect(runs.size).toBeGreaterThanOrEqual(10); // the old game dealt the same three rows in every run
  });
  it("deals easy and medium boards that can be cleared, and that careless jumping can get stuck on", () => {
    for (const level of [0, 1])
      for (const s of seeds) {
        const g = pegRound(level, seeded(s));
        expect(pegCount(g.pegs)).toBe(level === 0 ? 4 : 6);
        expect(pegCanStick(g.board, g.pegs)).toBe(true);
        let p = g.pegs;
        for (const j of g.solution) { expect(pegLegal(g.board, p)).toContainEqual(j); p = pegJump(p, j); }
        expect(pegCount(p)).toBe(1);
      }
    expect(pegCanStick(lineBoard(7), [true, true, false, false, false, false, false])).toBe(false);
  });
});

describe("no repeats inside a run for the other boards", () => {
  it("deals different bridges, knight boards and queen boards in one run", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const rng = seeded(s);
        const bridges = new Set<string>(), knights = new Set<string>(), queens = new Set<string>();
        const bk = (g: { times: number[] }) => g.times.join();
        const kk = (g: { start: number; stars: number[]; blocks: number[] }) => [g.start, g.stars.join(), g.blocks.join()].join("|");
        const qk = (g: { fixed: { r: number; c: number }; solution: number[] }) => g.fixed.r + "," + g.fixed.c + ":" + g.solution.join("");
        const b = [0, 1].map(() => bk(unseen(() => bridgeRound(level, rng), bk, bridges)));
        const k = [0, 1, 2].map(() => kk(unseen(() => knightRound(level, rng), kk, knights)));
        const q = [0, 1, 2].map(() => qk(unseen(() => queensRound(level, rng), qk, queens)));
        expect(new Set(b).size).toBe(2);
        expect(new Set(k).size).toBe(3);
        expect(new Set(q).size).toBe(3);
      }
  });
  it("loses most knight boards to random jumping inside the jump budget", () => {
    for (const level of levels) {
      let won = 0;
      for (const s of seeds) {
        const rng = seeded(s);
        const k = knightRound(level, rng);
        let pos = k.start;
        const got = new Set<number>();
        for (let m = 0; m < moveBudget(k.par); m++) {
          pos = pick(rng, knightTargets(k.size, pos, k.blocks));
          if (k.stars.includes(pos)) got.add(pos);
          if (got.size === k.stars.length) { won++; break; }
        }
      }
      expect(won).toBeLessThan(25);
    }
  });
});

/** Loads a game definition the way the arcade does (the path is built at run time, so the test file stays plain TypeScript). */
const game = async (slug: string) => (await import("../src/components/games/games/" + slug + ".tsx")).default as GameDef;

describe("second round: hearts for wrong steps in color-map and path-sum", () => {
  it("knows when a region has no free colour left, so the player is sent to a neighbour", () => {
    // Region 0 touches 1, 2 and 3.
    const m = { w: 2, h: 2, cells: [0, 1, 2, 3], regions: 4, colors: 3, edges: [[0, 1], [0, 2], [0, 3]] as [number, number][] };
    expect(mapClash(m.edges, [-1, 0, 1, -1], 0, 0)).toEqual([1]);
    expect(mapStuck(m, [-1, 0, 1, -1], 0)).toBe(false); // the third colour is still free
    expect(mapStuck(m, [-1, 0, 1, 2], 0)).toBe(true);
    expect(mapStuck(m, [-1, 0, 1, 2], 1)).toBe(false);
    for (const level of levels)
      for (const s of seeds.slice(0, 10)) {
        const b = mapRound(level, seeded(s));
        const blank = Array(b.regions).fill(-1);
        for (let r = 0; r < b.regions; r++) expect(mapStuck(b, blank, r)).toBe(false);
      }
  });
  it("always has paths that end on a wrong sum, so walking blindly to the corner costs hearts", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 40)) {
        const b = pathRound(level, seeded(s));
        const sums = pathSums(b.size, b.cells);
        expect(sums).toContain(b.target);
        expect(sums.filter((v) => v !== b.target).length).toBeGreaterThanOrEqual(sums.length * 0.75 - 1);
      }
  });
  it("gives both games three hearts and says so on the title screen", async () => {
    for (const slug of ["color-map", "path-sum"]) {
      const def = await game(slug);
      expect(def.lives).toBe(3);
      expect(def.howTo).toMatch(/עולה לב/);
      expect(def.howTo).toMatch(/שלושה לבבות/);
      expect(def.howTo).toMatch(/אינ[ום] עול/); // undo stays free
      expect(def.seconds?.(0)).toBeGreaterThan(0);
    }
  });
});

describe("second round: the seven games still draw, and their title texts match the new rules", () => {
  const slugs = ["river-crossing", "sort-network", "color-map", "path-sum", "topological-order", "peg-jump", "water-jugs"];
  it("draws the first screen of every level without an error", async () => {
    for (const slug of slugs) {
      const def = await game(slug);
      expect(def.slug).toBe(slug);
      for (let level = 0; level < def.levels.length; level++) {
        const api: GameApi = { level, round: 0, rounds: def.rounds(level), paused: false, reducedMotion: false, hit() {}, miss() {}, roundDone() {}, end() {}, announce() {}, sfx() {} };
        for (let i = 0; i < 6; i++) expect(renderToString(createElement(def.Play, { api })).length, slug + " level " + level).toBeGreaterThan(200);
      }
    }
  }, 60000);
  it("river crossing has a sail button and passengers that are buttons of their own", async () => {
    const def = await game("river-crossing");
    const api: GameApi = { level: 0, round: 0, rounds: 2, paused: false, reducedMotion: false, hit() {}, miss() {}, roundDone() {}, end() {}, announce() {}, sfx() {} };
    const html = renderToString(createElement(def.Play, { api }));
    expect(html).toMatch(/<button[^>]*class="pk-go rc-sail"[^>]*>.*הפליגו/);
    expect(html).not.toMatch(/<button[^>]*class="rc-hull"/); // the hull is no longer one button that swallows taps on passengers
    expect(def.controls).toContain("הפליגו");
  });
  it("sort network describes the new move and rates a wasted swap like a slip", async () => {
    const def = await game("sort-network");
    expect(def.howTo).toContain("שני קרונות כלשהם");
    expect(def.howTo).not.toContain("שכנים");
    expect(def.controls).not.toContain("שכנים");
    expect(def.lives).toBe(3);
    const base = { rounds: 3, level: 0 };
    expect(def.stars?.({ ...base, won: false, mistakes: 0 })).toBe(0);
    expect(def.stars?.({ ...base, won: true, mistakes: 0 })).toBe(3);
    expect(def.stars?.({ ...base, won: true, mistakes: 1 })).toBe(2);
    expect(def.stars?.({ ...base, won: true, mistakes: 3 })).toBe(1);
    const api: GameApi = { level: 2, round: 0, rounds: 3, paused: false, reducedMotion: false, hit() {}, miss() {}, roundDone() {}, end() {}, announce() {}, sfx() {} };
    const html = renderToString(createElement(def.Play, { api }));
    expect(html.match(/class="sn-car/g)).toHaveLength(6);
    expect(html).not.toContain("sn-swap"); // no neighbour-swap buttons any more
  });
  it("peg jump and water jugs say what changed on the title screen", async () => {
    const peg = await game("peg-jump");
    expect(peg.howTo).toContain("ביטול מהלך אינו מוריד נקודות");
    const jugs = await game("water-jugs");
    expect(jugs.levels.map((l) => l.hint)).toEqual(["שני כלים קטנים, 4 עד 6 מהלכים", "שני כלים גדולים יותר, 8 מהלכים", "שלושה כלים, 9 מהלכים ויותר"]);
  });
});
