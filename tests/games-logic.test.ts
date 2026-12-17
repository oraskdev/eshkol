import { describe, expect, it } from "vitest";
import { seeded } from "../src/lib/games/rng";
import { BUS_SEATS, busRound, busSolutions, checkBus } from "../src/lib/games/ten-bus";
import { GARDEN, isPair, memoryDeck, memoryLayout } from "../src/lib/games/memory";
import {
  allDark, isSolved, lightsPresses, lightsSize, makeMaze, mazeCoins, mazeDistance, mazeStep, moveRing, pressLight,
  scrambleLights, shuffleTiles, slideTile, solvedTiles, startTower, towerBest, towerDone,
} from "../src/lib/games/grids";
import {
  balloonOrder, bitsValue, bondDecoy, bondQuestion, coordRange, coordTarget, pizzaOrder, pointLabel, raceProblem,
  sameValue, tableQuestion, trainPattern, vaultBits, vaultTarget,
} from "../src/lib/games/numbers";
import { FINALS, LETTERS, letterRound, nextLetterOk, rainLetter, wordRound, WORDS } from "../src/lib/games/hebrew";
import { binOf, beltItems, SORT_SETS, sortRounds } from "../src/lib/games/science";
import { fallingShape, mapQuestion, matchesShape, MAP_H, MAP_W, placeAt, PLACES, placesFor, project, shapeKinds, shapeTarget, SHAPES } from "../src/lib/games/places";

const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
const levels = [0, 1, 2];

describe("ten-bus", () => {
  it("always offers a way to fill the bus exactly, and the right number of groups to pick", () => {
    for (const level of levels)
      for (const s of seeds) {
        const r = busRound(level, seeded(s));
        expect(r.seated).toBeGreaterThan(0);
        expect(r.seated).toBeLessThan(BUS_SEATS);
        expect(busSolutions(r).length).toBeGreaterThan(0);
        expect(r.pick).toBe(level === 2 ? 2 : 1);
        if (level < 2) expect(busSolutions(r)).toHaveLength(1);
        if (level === 2) for (const g of r.groups) expect(checkBus(r.seated, [g])).not.toBe("full");
      }
  });
  it("checks totals against ten seats", () => {
    expect(checkBus(7, [3])).toBe("full");
    expect(checkBus(7, [2])).toBe("under");
    expect(checkBus(7, [1, 4])).toBe("over");
  });
});

describe("garden-memory-pairs", () => {
  it("deals each picture exactly twice, and picture with word at the hard level", () => {
    for (const level of levels) {
      const deck = memoryDeck(level, seeded(level + 4));
      expect(deck).toHaveLength(memoryLayout(level).pairs * 2);
      const counts = new Map<string, number>();
      for (const c of deck) counts.set(c.pair, (counts.get(c.pair) ?? 0) + 1);
      expect([...counts.values()].every((n) => n === 2)).toBe(true);
      if (level === 2) for (const key of counts.keys()) expect(deck.filter((c) => c.pair === key).map((c) => c.face).sort()).toEqual(["picture", "word"]);
      const [a] = deck;
      expect(isPair(a, deck.find((c) => c.pair === a.pair && c.id !== a.id)!)).toBe(true);
      expect(isPair(a, a)).toBe(false);
    }
    expect(new Set(GARDEN.map((g) => g.word)).size).toBe(GARDEN.length);
  });
});

describe("lights-out", () => {
  it("builds solvable boards: replaying the presses turns every light off", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const size = lightsSize(level);
        const { board, solution } = scrambleLights(size, lightsPresses(level), seeded(s));
        expect(allDark(board)).toBe(false);
        let b = board;
        for (const c of solution) b = pressLight(b, size, c);
        expect(allDark(b)).toBe(true);
      }
  });
  it("flips a corner and its two neighbours", () => {
    const b = pressLight(Array(9).fill(false), 3, 0);
    expect(b.map(Number)).toEqual([1, 1, 0, 1, 0, 0, 0, 0, 0]);
  });
});

describe("sliding-tiles", () => {
  it("shuffles only with legal moves and recognises the solved order", () => {
    expect(isSolved(solvedTiles(3))).toBe(true);
    for (const s of seeds.slice(0, 20)) {
      const t = shuffleTiles(4, 30, seeded(s));
      expect([...t].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
      expect(isSolved(t)).toBe(false);
    }
    const solved = solvedTiles(3);
    expect(slideTile(solved, 3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7, 0, 8]);
    expect(slideTile(solved, 3, 0)).toBeNull();
  });
});

describe("maze", () => {
  it("connects every cell to the exit and blocks walls", () => {
    for (const s of seeds.slice(0, 10)) {
      const m = makeMaze(8, 8, seeded(s));
      for (let c = 0; c < 64; c++) expect(mazeDistance(m, 0, c)).toBeGreaterThanOrEqual(0);
      expect(mazeStep(m, 0, "up")).toBe(0);
      expect(mazeStep(m, 0, "left")).toBe(0);
      const coins = mazeCoins(m, 3, seeded(s));
      expect(new Set(coins).size).toBe(3);
      expect(coins).not.toContain(0);
      expect(coins).not.toContain(63);
    }
  });
});

describe("hanoi", () => {
  it("allows only smaller rings on bigger ones and finishes in 2^n − 1 moves", () => {
    let pegs = startTower(3);
    expect(moveRing(pegs, 1, 0)).toBeNull();
    const solve = (n: number, a: number, b: number, c: number): [number, number][] =>
      n === 0 ? [] : [...solve(n - 1, a, c, b), [a, c], ...solve(n - 1, b, a, c)];
    const moves = solve(3, 0, 1, 2);
    expect(moves).toHaveLength(towerBest(3));
    pegs = moveRing(pegs, 0, 1)!;
    expect(moveRing(pegs, 0, 1)).toBeNull(); // ring 2 cannot sit on ring 1
    pegs = startTower(3);
    for (const [a, b] of moves) pegs = moveRing(pegs, a, b)!;
    expect(towerDone(pegs, 3)).toBe(true);
  });
});

describe("binary-lock", () => {
  it("adds switch values as powers of two and keeps codes in range", () => {
    expect(bitsValue([true, false, true, true])).toBe(13);
    for (const level of levels)
      for (const s of seeds) {
        const t = vaultTarget(level, seeded(s));
        expect(t).toBeGreaterThan(0);
        expect(t).toBeLessThan(2 ** vaultBits(level));
        if (level > 0) expect(t & (t - 1)).not.toBe(0);
      }
  });
});

describe("coordinate-hunt", () => {
  it("keeps targets on the grid and writes points as (x, y)", () => {
    for (const level of levels)
      for (const s of seeds) {
        const p = coordTarget(level, seeded(s));
        const { min, max } = coordRange(level);
        expect(p.x).toBeGreaterThanOrEqual(min);
        expect(p.y).toBeLessThanOrEqual(max);
      }
    expect(pointLabel({ x: -2, y: 3 })).toBe("(-2, 3)");
  });
});

describe("balloon-count-pop", () => {
  it("counts up to 5, up to 10 and back from 10", () => {
    expect(balloonOrder(0)).toEqual([1, 2, 3, 4, 5]);
    expect(balloonOrder(1)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(balloonOrder(2)).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  });
});

describe("shape-catch", () => {
  it("names shapes correctly and matches targets by name or number of sides", () => {
    expect(SHAPES.triangle.sides).toBe(3);
    expect(SHAPES.rhombus.sides).toBe(4);
    expect(SHAPES.hexagon.sides).toBe(6);
    expect(matchesShape({ sides: 4, label: "" }, "rectangle")).toBe(true);
    expect(matchesShape({ sides: 4, label: "" }, "pentagon")).toBe(false);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const t = shapeTarget(level, rng);
        expect(shapeKinds(level).some((k) => matchesShape(t, k))).toBe(true);
        expect(shapeKinds(level)).toContain(fallingShape(level, t, rng));
      }
  });
});

describe("number-bond-catch", () => {
  it("asks for the missing part of 5, 10 or 20 and never drops a decoy equal to it", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const b = bondQuestion(level, rng);
        expect(b.part + b.missing).toBe([5, 10, 20][level]);
        expect(b.missing).toBeGreaterThanOrEqual(0);
        expect(bondDecoy(b, rng)).not.toBe(b.missing);
      }
  });
});

describe("addition-race", () => {
  it("computes answers correctly, stays in range and offers three different choices", () => {
    for (const level of levels)
      for (const s of seeds) {
        const p = raceProblem(level, seeded(s));
        expect(p.answer).toBe(p.op === "+" ? p.a + p.b : p.a - p.b);
        expect(p.answer).toBeGreaterThanOrEqual(0);
        expect(p.answer).toBeLessThanOrEqual([10, 20, 100][level]);
        expect(new Set(p.choices).size).toBe(3);
        expect(p.choices.filter((c) => c === p.answer)).toHaveLength(1);
        expect(Math.min(...p.choices)).toBeGreaterThanOrEqual(0);
      }
  });
});

describe("times-table-meteors", () => {
  it("multiplies correctly and never offers the answer as a decoy", () => {
    for (const level of levels)
      for (const s of seeds) {
        const q = tableQuestion(level, seeded(s));
        expect(q.answer).toBe(q.a * q.b);
        if (level === 0) expect([2, 5, 10]).toContain(q.a);
        expect(q.decoys).toHaveLength(3);
        expect(q.decoys).not.toContain(q.answer);
        expect(new Set(q.decoys).size).toBe(3);
        expect(Math.min(...q.decoys)).toBeGreaterThan(0);
      }
  });
});

describe("fraction-pizza-shop", () => {
  it("has exactly one pizza equal to the order", () => {
    expect(sameValue({ n: 1, d: 2 }, { n: 3, d: 6 })).toBe(true);
    expect(sameValue({ n: 2, d: 3 }, { n: 3, d: 4 })).toBe(false);
    for (const level of levels)
      for (const s of seeds) {
        const o = pizzaOrder(level, seeded(s));
        expect(o.pizzas).toHaveLength(3);
        expect(o.pizzas.filter((p) => sameValue(p, o.order))).toHaveLength(1);
        for (const p of [o.order, ...o.pizzas]) {
          expect(p.n).toBeGreaterThan(0);
          expect(p.n).toBeLessThan(p.d);
        }
        if (level === 2) expect(o.pizzas.find((p) => sameValue(p, o.order))!.d).toBeGreaterThan(o.order.d);
      }
  });
});

describe("hebrew-letter-rain", () => {
  it("covers all 22 letters and 5 finals, and always rains the target among other letters", () => {
    expect(LETTERS).toHaveLength(22);
    expect(new Set(LETTERS.map((l) => l.letter)).size).toBe(22);
    for (const l of LETTERS) expect(l.word.startsWith(l.letter)).toBe(true);
    for (const f of FINALS) expect(f.word.endsWith(f.letter)).toBe(true);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const r = letterRound(level, rng);
        expect(r.pool).not.toContain(r.target);
        expect(r.pool.length).toBeGreaterThan(0);
        const drops = Array.from({ length: 50 }, () => rainLetter(r, rng));
        expect(drops).toContain(r.target);
      }
  });
});

describe("hebrew-word-builder", () => {
  it("uses each word's letters as tiles, checks letters in order and ends finals correctly", () => {
    for (const w of WORDS) {
      expect(w.word).toMatch(/^[א-ת]+$/);
      expect(/[כמנפצ]$/.test(w.word)).toBe(false); // a final letter is used at the end of a word
      expect(/[ךםןףץ]./.test(w.word)).toBe(false);
    }
    for (const level of levels)
      for (const s of seeds) {
        const r = wordRound(level, seeded(s));
        const letters = [...r.word];
        const pool = r.tiles.slice();
        for (const l of letters) {
          const i = pool.indexOf(l);
          expect(i).toBeGreaterThanOrEqual(0);
          pool.splice(i, 1);
        }
        expect(pool).toHaveLength(level === 0 ? 0 : 2);
      }
    expect(nextLetterOk("כלב", 0, "כ")).toBe(true);
    expect(nextLetterOk("כלב", 1, "ב")).toBe(false);
  });
});

describe("israel-map-quest", () => {
  it("places every city on the map with south below north, and taps find the nearest place", () => {
    const eilat = project(29.56, 34.95), haifa = project(32.79, 34.99), jerusalem = project(31.78, 35.21), telAviv = project(32.08, 34.78);
    expect(eilat.y).toBeGreaterThan(haifa.y);
    expect(jerusalem.x).toBeGreaterThan(telAviv.x); // Jerusalem is east of Tel Aviv
    for (const p of PLACES) {
      const q = project(p.lat, p.lon);
      expect(q.x).toBeGreaterThan(0);
      expect(q.x).toBeLessThan(MAP_W);
      expect(q.y).toBeGreaterThan(0);
      expect(q.y).toBeLessThan(MAP_H);
      expect(placeAt(2, q.x + 2, q.y - 2)?.name).toBe(p.name);
    }
    expect(placesFor(0).map((p) => p.name)).toEqual(["ירושלים", "תל אביב–יפו", "חיפה", "באר שבע", "אילת"]);
    for (const level of levels) for (const s of seeds) expect(placesFor(level)).toContain(mapQuestion(level, seeded(s)));
  });
});

describe("science-sorting-belt", () => {
  it("puts every item in one bin and serves twelve items", () => {
    for (const set of SORT_SETS) {
      const names = set.items.map(([w]) => w);
      expect(new Set(names).size).toBe(names.length);
      expect(set.items.filter(([, b]) => b === 0).length).toBe(set.items.filter(([, b]) => b === 1).length);
    }
    expect(binOf(2, "עטלף")).toBe(0); // a bat is a mammal
    expect(binOf(2, "פינגווין")).toBe(1); // a penguin is a bird
    expect(binOf(1, "אלמוג")).toBe(1); // coral is an animal
    expect(binOf(0, "פטרייה")).toBe(0); // a mushroom is alive
    for (const level of levels) expect(beltItems(level, seeded(level))).toHaveLength(sortRounds);
  });
});

describe("pattern-train", () => {
  it("continues the pattern with exactly one correct choice", () => {
    for (const level of levels)
      for (const s of seeds) {
        const p = trainPattern(level, seeded(s));
        expect(p.choices).toHaveLength(3);
        expect(new Set(p.choices).size).toBe(3);
        expect(p.choices).toContain(p.answer);
        if (p.kind === "numbers") {
          const nums = [...p.cars, p.answer].map(Number);
          const step = nums[1] - nums[0];
          for (let i = 1; i < nums.length; i++) expect(nums[i] - nums[i - 1]).toBe(step);
        } else {
          const period = level === 0 ? 2 : 3;
          const all = [...p.cars, p.answer];
          for (let i = period; i < all.length; i++) expect(all[i]).toBe(all[i - period]);
        }
      }
  });
});

// rebuilt in phase 2
import {
  bridgeBest, bridgeCanCross, bridgeRound, CRITTER_NAMES, dangerText, jugApply, jugDistances, jugDone, jugRound, makeRiver,
  riverDanger, riverDone, riverPar, riverRound, riverSail,
} from "../src/lib/games/crossings";
import {
  colorMap, knightPar, knightRound, knightTargets, mapClash, mapDone, mapRound, pathNext, pathRound, pathSums, pegCount,
  pegJump, pegLegal, pegRound, queenConflict, queenSolutions, queensDone, queensRound, triangleBoard,
} from "../src/lib/games/boards";
import {
  balanceDiff, balanceRound, balanceSolve, bisectGuess, bisectShape, changeRound, coverCounts, coverRound, euclidCut,
  euclidRound, euclidSteps, fillRound, fillSums, fraction, gcd, machinePar, machineRound, minPieces, nimReply, nimRound,
  nimWinningTake, OPS,
} from "../src/lib/games/number-puzzles";
import {
  edgeHeading, inversions, isSorted, isValidOrder, PROJECTS, projectsFor, robotPar, robotRound, robotWon, runRobot,
  sameHeading, sortRound, taskReady, turtleRound, unitSteps, type Cmd,
} from "../src/lib/games/code-puzzles";
import { canFollow, chainRound, CHAIN_WORDS, clueHolds, clueText, codeRound, isChain, lastLetter, solutionsFor } from "../src/lib/games/word-logic";

describe("river-crossing", () => {
  it("solves the classic puzzle in seven crossings and flags the goat left with the cabbage", () => {
    const r = makeRiver(["wolf", "goat", "cabbage"], 1);
    expect(r.par).toBe(7);
    const s = riverSail(r, 0, [0])!; // farmer takes the wolf
    expect(riverDanger(r, s)).toEqual([1, 2]);
    expect(dangerText(r, [1, 2])).toBe("העז תאכל את הכרוב");
    expect(riverSail(r, 0, [0, 1])).toBeNull();
  });
  it("generates solvable boards with real dangers at every level", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 25)) {
        const r = riverRound(level, seeded(s));
        expect(r.par).toBeGreaterThan(0);
        expect(r.dangers.length).toBeGreaterThanOrEqual(r.cast.length - 1);
        for (const c of r.cast) expect(CRITTER_NAMES[c]).toMatch(/[א-ת]/);
        expect(riverDone(r, (1 << (r.cast.length + 1)) - 1)).toBe(true);
      }
  });
});

describe("bridge", () => {
  it("knows the classic 17-minute answer and needs the fast-pair trick from four walkers", () => {
    expect(bridgeBest([1, 2, 5, 10])).toBe(17);
    expect(bridgeBest([1, 2, 5])).toBe(8);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const b = bridgeRound(level, seeded(s));
        expect(b.times).toHaveLength(level + 3);
        expect(b.limit).toBe(bridgeBest(b.times));
      }
    expect(bridgeCanCross([0, 0, 1], 0, [0, 1])).toBe(true);
    expect(bridgeCanCross([0, 0, 1], 0, [0, 2])).toBe(false);
    expect(bridgeCanCross([0, 0, 0], 0, [0, 1, 2])).toBe(false);
  });
});

describe("water-jugs", () => {
  it("pours only what fits and reaches each target in the stated number of moves", () => {
    expect(jugApply([3, 5], [3, 4], { kind: "pour", from: 0, to: 1 })).toEqual([2, 5]);
    expect(jugDistances([3, 5]).get(4)).toBe(6);
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const j = jugRound(level, seeded(s));
        expect(j.caps).not.toContain(j.target);
        expect(jugDistances(j.caps).get(j.target)).toBe(j.par);
        expect(jugDone([0, j.target], j.target)).toBe(true);
      }
  });
});

describe("queens", () => {
  it("counts the known solutions and keeps each fixed queen inside a real solution", () => {
    expect(queenSolutions(4)).toHaveLength(2);
    expect(queenSolutions(5)).toHaveLength(10);
    expect(queenSolutions(6)).toHaveLength(4);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const q = queensRound(level, seeded(s));
        expect(q.solution[q.fixed.r]).toBe(q.fixed.c);
        const placed = q.solution.map((c, r) => ({ r, c }));
        expect(queensDone(q.n, placed)).toBe(true);
      }
    expect(queenConflict([{ r: 0, c: 0 }], { r: 2, c: 2 })).toEqual({ r: 0, c: 0 });
    expect(queenConflict([{ r: 0, c: 0 }], { r: 1, c: 2 })).toBeNull();
  });
});

describe("peg-jump", () => {
  it("replays the generated solution down to a single peg", () => {
    expect(triangleBoard(5).holes).toHaveLength(15);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const { board, pegs, solution } = pegRound(level, seeded(s));
        let p = pegs;
        for (const j of solution) {
          expect(pegLegal(board, p)).toContainEqual(j);
          p = pegJump(p, j);
        }
        expect(pegCount(p)).toBe(1);
      }
  });
});

describe("knight-path", () => {
  it("moves in an L shape and reaches every star in the computed number of jumps", () => {
    expect(knightTargets(5, 0).sort((a, b) => a - b)).toEqual([7, 11]);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const k = knightRound(level, seeded(s));
        expect(k.par).toBe(knightPar(k.size, k.start, k.stars, k.blocks));
        expect(k.par).toBeGreaterThan(0);
        expect(k.stars).not.toContain(k.start);
        for (const b of k.blocks) expect([k.start, ...k.stars]).not.toContain(b);
      }
  });
});

describe("path-sum", () => {
  it("builds a right/down path with the target sum and keeps most paths wrong", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const p = pathRound(level, seeded(s));
        expect(p.solution[0]).toBe(0);
        expect(p.solution.at(-1)).toBe(p.size * p.size - 1);
        for (let i = 1; i < p.solution.length; i++) expect(pathNext(p.size, p.solution[i - 1])).toContain(p.solution[i]);
        expect(p.solution.reduce((t, i) => t + p.cells[i], 0)).toBe(p.target);
        const sums = pathSums(p.size, p.cells);
        expect(sums.filter((x) => x !== p.target).length).toBeGreaterThan(0);
      }
  });
});

describe("color-map", () => {
  it("grows connected maps that need exactly three colours", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 10)) {
        const m = mapRound(level, seeded(s));
        expect(new Set(m.cells).size).toBe(m.regions);
        const paint = colorMap(m.regions, m.edges, 3)!;
        expect(mapDone(m, paint)).toBe(true);
        expect(colorMap(m.regions, m.edges, 2)).toBeNull();
        const [a, b] = m.edges[0];
        const p = Array(m.regions).fill(-1);
        p[b] = 1;
        expect(mapClash(m.edges, p, a, 1)).toContain(b);
      }
  });
});

describe("balance-scale", () => {
  it("can always balance the parcel with the given weights", () => {
    for (const level of levels)
      for (const s of seeds) {
        const r = balanceRound(level, seeded(s));
        const pans = balanceSolve(r.parcel, r.weights)!;
        expect(pans).not.toBeNull();
        expect(balanceDiff(r.parcel, r.weights, pans)).toBe(0);
      }
    expect(balanceDiff(8, [1, 3, 9], [-1, 0, 1])).toBe(0);
  });
});

describe("change-maker", () => {
  it("knows the fewest coins and keeps amounts payable", () => {
    expect(minPieces(23, [1, 2, 5, 10])).toBe(4);
    for (const level of levels)
      for (const s of seeds) {
        const t = changeRound(level, seeded(s));
        expect(t.amount).toBeGreaterThan(0);
        expect(t.least).toBe(minPieces(t.amount, t.pieces));
        if (level === 2) expect(t.paid - t.price).toBe(t.amount);
      }
  });
});

describe("euclid", () => {
  it("cuts squares until the last square's side is the greatest common divisor", () => {
    for (const level of levels)
      for (const s of seeds) {
        const { a, b } = euclidRound(level, seeded(s));
        let w = a, h = b, cuts = 0, done = false;
        while (!done) {
          const k = Math.floor(Math.max(w, h) / Math.min(w, h));
          expect(euclidCut(w, h, k + 1)).toBeNull();
          const r = euclidCut(w, h, k)!;
          ({ w, h, done } = r);
          cuts++;
        }
        expect(w).toBe(gcd(a, b));
        expect(cuts).toBe(euclidSteps(a, b));
      }
  });
});

describe("target-machine", () => {
  it("reaches the target in exactly the shortest number of operations", () => {
    expect(OPS.half.run(7)).toBeNull();
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const m = machineRound(level, seeded(s));
        expect(machinePar(m.start, m.target, m.ops)).toBe(m.par);
        expect(m.limit).toBeGreaterThanOrEqual(m.par);
      }
  });
});

describe("fraction-fill", () => {
  it("asks for an amount that the cups make in exactly the given number of pours", () => {
    expect(fraction(9, 12)).toEqual([3, 4]);
    for (const level of levels)
      for (const s of seeds) {
        const f = fillRound(level, seeded(s));
        expect(f.target).toBeLessThan(f.den);
        expect(fillSums(f.cups, f.pours).has(f.target)).toBe(true);
      }
  });
});

describe("interval-cover", () => {
  it("hides an exact cover among overlapping decoys", () => {
    for (const level of levels)
      for (const s of seeds) {
        const c = coverRound(level, seeded(s));
        const on = c.pieces.map((_, i) => c.solution.includes(i));
        expect(coverCounts(c.n, c.pieces, on).every((x) => x === 1)).toBe(true);
        expect(c.pieces.length).toBeGreaterThan(c.solution.length);
      }
  });
});

describe("number-bisection", () => {
  it("narrows the range and always finds the number within the allowed guesses by halving", () => {
    for (const level of levels) {
      const { max, guesses } = bisectShape(level);
      for (let secret = 1; secret <= max; secret++) {
        let lo = 1, hi = max, n = 0, found = false;
        while (!found) {
          n++;
          const r = bisectGuess(lo, hi, Math.floor((lo + hi) / 2), secret);
          ({ lo, hi } = r);
          found = r.result === "hit";
        }
        expect(n).toBeLessThanOrEqual(guesses);
      }
    }
  });
});

describe("parity-nim", () => {
  it("gives the player a winning start and lets a perfect rival punish mistakes", () => {
    for (const level of levels)
      for (const s of seeds) {
        const r = nimRound(level, seeded(s));
        expect(r.pile % (r.take + 1)).not.toBe(0);
      }
    expect(nimWinningTake(7, 2)).toBe(1);
    expect(nimReply(10, 3, 1, seeded(1))).toBe(2);
  });
});

describe("robot-program", () => {
  it("has a program of the computed length that the runner accepts", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 15)) {
        const b = robotRound(level, seeded(s));
        expect(robotPar(b)).toBe(b.par);
        expect(b.limit).toBeGreaterThanOrEqual(b.par);
        // Search for a program of length par and replay it.
        const cmds: Cmd[] = ["F", "L", "R"];
        let found = false;
        const go = (prog: Cmd[]): void => {
          if (found) return;
          const { frames, crash } = runRobot(b, prog);
          if (crash >= 0) return;
          if (prog.length === b.par) { if (robotWon(b, frames.at(-1)!)) found = true; return; }
          for (const c of cmds) go([...prog, c]);
        };
        if (b.par <= 9) { go([]); expect(found).toBe(true); }
      }
  });
});

describe("turtle-polygon", () => {
  it("traces closed outlines with the right turn angle", () => {
    expect(unitSteps([[0, 0], [2, 0], [2, 1], [0, 1]])).toHaveLength(6);
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const o = turtleRound(level, seeded(s));
        const n = o.points.length;
        for (let i = 0; i < n; i++) {
          const turn = (((edgeHeading(o, (i + 1) % n) - edgeHeading(o, i)) % 360) + 360) % 360;
          if (level === 2) expect(sameHeading(turn, o.turn)).toBe(true);
          else expect([0, 90, 270]).toContain(Math.round(turn));
        }
      }
  });
});

describe("sort-network", () => {
  it("needs as many neighbour swaps as there are inversions", () => {
    expect(inversions([3, 1, 4, 2])).toBe(3);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const cars = sortRound(level, seeded(s));
        let a = cars.slice(), swaps = 0;
        while (!isSorted(a)) {
          const i = a.findIndex((v, j) => j > 0 && a[j - 1] > v);
          a = a.slice();
          [a[i - 1], a[i]] = [a[i], a[i - 1]];
          swaps++;
        }
        expect(swaps).toBe(inversions(cars));
      }
  });
});

describe("topological-order", () => {
  it("only lists tasks whose requirements come earlier, and every level has projects", () => {
    for (const p of PROJECTS) {
      expect(p.needs).toHaveLength(p.tasks.length);
      const order: number[] = [];
      while (order.length < p.tasks.length) {
        const i = p.tasks.findIndex((_, j) => taskReady(p, order, j));
        expect(i).toBeGreaterThanOrEqual(0);
        order.push(i);
      }
      expect(isValidOrder(p, order)).toBe(true);
      expect(isValidOrder(p, order.slice().reverse())).toBe(false);
    }
    for (const level of levels) expect(projectsFor(level).length).toBeGreaterThanOrEqual(3);
  });
});

describe("word-chain", () => {
  it("links words by last and first letter, reading final letters as regular ones", () => {
    expect(lastLetter("גן")).toBe("נ");
    expect(canFollow("גן", "נר")).toBe(true);
    expect(new Set(CHAIN_WORDS).size).toBe(CHAIN_WORDS.length);
    for (const level of levels)
      for (const s of seeds) {
        const r = chainRound(level, seeded(s));
        expect(isChain(r.chain)).toBe(true);
        expect(new Set(r.words).size).toBe(r.words.length);
        expect([...r.words].sort()).toEqual([...r.chain].sort());
      }
  });
});

describe("logic-code", () => {
  it("writes clues that leave exactly one order", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const r = codeRound(level, seeded(s));
        expect(solutionsFor(r.tokens, r.clues)).toEqual([r.secret]);
        for (const c of r.clues) {
          expect(clueHolds(c, r.secret)).toBe(true);
          expect(clueText(c, r.tokens.length)).toMatch(/[א-ת]/);
        }
      }
  });
});
