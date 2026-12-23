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
        expect([[4, 5, 6], [10], [20]][level]).toContain(b.part + b.missing);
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
        expect(pool).toHaveLength(level === 0 ? (letters.length === 2 ? 1 : 0) : 2); // a two-letter word gets one extra letter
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
    expect(placesFor(0).map((p) => p.name)).toEqual(["ירושלים", "תל אביב–יפו", "חיפה", "באר שבע", "אילת", "טבריה", "אשדוד", "נתניה"]);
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
    expect(binOf(1, "כריש")).toBe(2); // a shark is a fish
    expect(binOf(0, "קקטוס")).toBe(1); // a cactus is a plant
    for (const level of levels) expect(beltItems(level, seeded(level))).toHaveLength(sortRounds);
  });
});

describe("pattern-train", () => {
  it("continues the pattern with exactly one correct choice", () => {
    for (const level of levels)
      for (const s of seeds) {
        const p = trainPattern(level, seeded(s));
        // Shape trains offer only cargo that is on the train, so a two-shape train has two choices.
        expect(p.choices.length).toBeGreaterThanOrEqual(2);
        expect(new Set(p.choices).size).toBe(p.choices.length);
        expect(p.choices).toContain(p.answer);
        expect(p.seq[p.gap]).toBe(p.answer);
        if (p.kind === "numbers") {
          const nums = p.seq.map(Number);
          const step = nums[1] - nums[0];
          for (let i = 1; i < nums.length; i++) expect(nums[i] - nums[i - 1]).toBe(step);
        } else {
          const period = p.rule.length;
          for (let i = period; i < p.seq.length; i++) expect(p.seq[i]).toBe(p.seq[i - period]);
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
  edgeHeading, isSorted, isValidOrder, PROJECTS, projectsFor, robotPar, robotRound, robotWon, runRobot,
  sameHeading, sortPar, sortRound, swapCars, taskReady, turtleRound, unitSteps, type Cmd,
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
        expect(fillSums(f.cups, f.least).has(f.target - f.start)).toBe(true);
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
          if (level === 2) expect([45, 60, 90, 120, 135]).toContain(Math.round(turn));
          else expect([0, 90, 270]).toContain(Math.round(turn));
        }
      }
  });
});

describe("sort-network", () => {
  it("needs as many swaps of any two cars as there are cars minus cycles", () => {
    expect(sortPar([3, 1, 4, 2])).toBe(3);
    expect(sortPar([2, 1, 4, 3])).toBe(2);
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const cars = sortRound(level, seeded(s));
        const order = [...cars].sort((x, y) => x - y);
        let a = cars.slice(), swaps = 0;
        while (!isSorted(a)) {
          // Bring the right car to the first wrong place: every such swap puts one more car in its final place.
          const i = a.findIndex((v, j) => v !== order[j]);
          a = swapCars(a, i, a.indexOf(order[i])).cars;
          swaps++;
        }
        expect(swaps).toBe(sortPar(cars));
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

// new in phase 2
import { binForToy, nextToy, sameCard, sequenceRound, sortBins, RULES_BY_LEVEL } from "../src/lib/games/early";
import {
  clockDigital, clockQuestion, clockWords, estimateQuestion, fewestPieces, handAngles, LENGTHS, moneyFor, placeDigits, placeTask, placeValue,
  sameShare, sameTime, shareOf, shareQuestion, shekels, shopPrice, UNIT_PAIRS, WEIGHTS,
} from "../src/lib/games/measures";
import {
  angleHit, angleKind, angleTarget, applyStep, armAngle, decimalLine, decimalText, equationTask, floorTask, isSolved as eqSolved, lineHits,
  lineTask, lineText, lineY, nextStep, saleQuestion, salePay, saleSave, sameStep, SLOPES, stepChoices, tickValue,
} from "../src/lib/games/algebra";
import { ENGLISH_WORDS, englishRound, GRAMMAR_SETS, gateOf, grammarWords } from "../src/lib/games/language";
import { chainRound as foodChainRound, FOOD_CHAINS, LANDS, OCEAN_SPOTS, REGIONS, WORLD_CLUES, worldQuestion, lonlat, WORLD_W, WORLD_H } from "../src/lib/games/world";

describe("color-size-sort", () => {
  it("puts every toy in exactly one basket", () => {
    for (const level of levels)
      for (const s of seeds) {
        const toy = nextToy(level, seeded(s));
        const bins = sortBins(level);
        expect(bins.filter((b) => (b.color === undefined || b.color === toy.color) && (b.big === undefined || b.big === toy.big))).toHaveLength(1);
        expect(binForToy(level, toy)).toBeGreaterThanOrEqual(0);
      }
    expect(sortBins(2)).toHaveLength(4);
    expect(binForToy(2, { kind: "ball", color: "blue", big: false })).toBe(3);
  });
});

describe("what-comes-next", () => {
  it("offers three different cards and the answer continues the rule", () => {
    for (const level of levels)
      for (const s of seeds) {
        const q = sequenceRound(level, seeded(s));
        expect(RULES_BY_LEVEL[level]).toContain(q.rule);
        expect(q.cards).toHaveLength(3);
        expect(q.choices).toHaveLength(4);
        expect(q.choices.filter((c) => sameCard(c, q.answer))).toHaveLength(1);
        for (let i = 0; i < q.choices.length; i++) for (let j = i + 1; j < q.choices.length; j++) expect(sameCard(q.choices[i], q.choices[j])).toBe(false);
        const all = [...q.cards, q.answer];
        const dc = all[1].count - all[0].count, ds = all[1].size - all[0].size, dt = (all[1].turn - all[0].turn + 360) % 360;
        for (let i = 1; i < all.length; i++) {
          expect(all[i].count - all[i - 1].count).toBe(dc);
          expect(all[i].size - all[i - 1].size).toBe(ds);
          expect((all[i].turn - all[i - 1].turn + 360) % 360).toBe(dt);
          expect(all[i].count).toBeGreaterThan(0);
        }
        // Dots and flowers are never told apart by turning alone.
        if (q.icon !== "arrow") for (const c of q.choices) expect(c.turn).toBe(0);
      }
  });
});

describe("clock-time-rush", () => {
  it("names times in Hebrew and offers only one matching ticket", () => {
    expect(clockWords({ h: 3, m: 0 })).toBe("שלוש");
    expect(clockWords({ h: 3, m: 30 })).toBe("שלוש וחצי");
    expect(clockWords({ h: 2, m: 15 })).toBe("שתיים ורבע");
    expect(clockWords({ h: 12, m: 45 })).toBe("רבע לאחת");
    expect(clockWords({ h: 11, m: 45 })).toBe("רבע לשתים עשרה");
    expect(clockDigital({ h: 9, m: 0 })).toBe("9:00");
    expect(handAngles({ h: 3, m: 30 })).toEqual({ hour: 105, minute: 180 });
    for (const level of levels)
      for (const s of seeds) {
        const q = clockQuestion(level, seeded(s));
        expect(q.choices).toHaveLength(level === 2 ? 4 : 3);
        expect(q.choices.filter((c) => sameTime(c, q.time))).toHaveLength(1);
        expect(new Set(q.choices.map(clockDigital)).size).toBe(q.choices.length);
        for (const c of q.choices) { expect(c.h).toBeGreaterThanOrEqual(1); expect(c.h).toBeLessThanOrEqual(12); }
        if (level === 0) expect(q.time.m).toBe(0);
        if (level === 1) expect([0, 30]).toContain(q.time.m);
      }
  });
});

describe("shekel-shop", () => {
  it("uses real Israeli coins and notes and every price can be paid exactly", () => {
    expect(moneyFor(0).map((m) => m.value)).toEqual([100, 200, 500, 1000]);
    expect(moneyFor(1).map((m) => m.value)).toEqual([100, 200, 500, 1000, 2000, 5000]);
    expect(moneyFor(2).map((m) => m.label)).toContain("½ ₪");
    expect(shekels(1250)).toBe("12.50 ₪");
    expect(shekels(730)).toBe("7.30 ₪");
    expect(shekels(700)).toBe("7 ₪");
    expect(fewestPieces(1800, [100, 200, 500, 1000])).toBe(4); // 10 + 5 + 2 + 1
    expect(fewestPieces(8760, [100, 200, 500, 1000, 2000, 5000])).toBe(Infinity); // agorot need agorot coins
    for (const level of levels)
      for (const s of seeds) {
        const p = shopPrice(level, seeded(s));
        const values = moneyFor(level).map((m) => m.value);
        expect(Number.isFinite(fewestPieces(p, values))).toBe(true);
        if (level === 0) expect(p).toBeLessThanOrEqual(1900);
        if (level === 1) { expect(p).toBeGreaterThanOrEqual(2100); expect(p % 100).toBe(0); }
        if (level === 2) { expect(p % 100).not.toBe(0); expect(p % 10).toBe(0); }
      }
  });
});

describe("place-value-factory", () => {
  it("builds every target from at most nine of each block", () => {
    expect(placeDigits(405, 3)).toEqual([5, 0, 4]);
    expect(placeValue([5, 0, 4])).toBe(405);
    for (const level of levels)
      for (const s of seeds) {
        const t = placeTask(level, seeded(s));
        expect(t.places).toBe(level + 2);
        expect(t.target).toBeLessThan(10 ** t.places);
        expect(t.target).toBeGreaterThanOrEqual(10 ** (t.places - 1));
        expect(placeValue(placeDigits(t.target, t.places))).toBe(t.target);
        if (level === 2) expect(t.prompt.split(" + ").reduce((sum, part) => sum + Number(part.replace(/,/g, "")), 0)).toBe(t.target);
        else expect(t.prompt).not.toBe(String(t.target)); // said in words or as a mixed-up sum, never as plain digits
      }
  });
});

describe("measure-estimate", () => {
  it("has one sensible answer and compares converted units correctly", () => {
    for (const [, n, unit] of LENGTHS) { expect(n).toBeGreaterThan(0); expect(["ס״מ", "מ׳", "ק״מ"]).toContain(unit); }
    for (const w of WEIGHTS) expect(new Set(w.slice(1)).size).toBe(3);
    for (const level of levels)
      for (const s of seeds) {
        const q = estimateQuestion(level, seeded(s));
        if (q.kind === "pick") {
          expect(q.choices).toContain(q.answer);
          expect(new Set(q.choices).size).toBe(3);
        } else {
          const unit = (text: string) => text.split(" ").slice(1).join(" ");
          const pair = UNIT_PAIRS.find((u) => [u.big, u.small].includes(unit(q.left)) && [u.big, u.small].includes(unit(q.right)) && unit(q.left) !== unit(q.right))!;
          const value = (text: string) => { const [n, ...u] = text.split(" "); return Number(n.replace(/,/g, "")) * (u.join(" ") === pair.big ? pair.factor : 1); };
          const l = value(q.left), r = value(q.right);
          expect(q.answer).toBe(l === r ? "equal" : l > r ? "left" : "right");
        }
      }
  });
});

describe("remainder-share", () => {
  it("keeps the remainder smaller than the number of pirates", () => {
    expect(shareOf(23, 4)).toEqual({ q: 5, r: 3 });
    for (const level of levels)
      for (const s of seeds) {
        const q = shareQuestion(level, seeded(s));
        expect(q.answer).toEqual(shareOf(q.total, q.groups));
        expect(q.answer.r).toBeLessThan(q.groups);
        expect(q.total).toBeLessThanOrEqual(level === 0 ? 30 : 99);
        if (level === 2) expect(q.answer.r).toBeGreaterThan(0);
        expect(q.choices).toHaveLength(3);
        expect(q.choices.filter((c) => sameShare(c, q.answer))).toHaveLength(1);
        for (const c of q.choices) if (!sameShare(c, q.answer)) expect(c.q * q.groups + c.r === q.total && c.r < q.groups).toBe(false);
      }
  });
});

describe("angle-arm", () => {
  it("classifies angles and reads the arm from a pointer position", () => {
    expect(angleKind(45)).toBe("acute");
    expect(angleKind(90)).toBe("right");
    expect(angleKind(120)).toBe("obtuse");
    expect(angleKind(180)).toBe("straight");
    expect(armAngle(10, 0)).toBe(0);
    expect(armAngle(0, -10)).toBe(90);
    expect(armAngle(-10, 0)).toBe(180);
    expect(armAngle(10, -10)).toBe(45);
    expect(armAngle(-10, 1)).toBe(180);
    expect(armAngle(10, 1)).toBe(0);
    expect(angleHit(1, 60, 65)).toBe(true);
    expect(angleHit(1, 60, 70)).toBe(false);
    expect(angleHit(2, 60, 70)).toBe(true);
    for (const level of levels)
      for (const s of seeds) {
        const a = angleTarget(level, seeded(s));
        expect(a % 5).toBe(0);
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThanOrEqual(level === 0 ? 180 : 175);
      }
  });
});

describe("decimal-rocket-landing", () => {
  it("places the target strictly inside the line, on a tick", () => {
    expect(decimalText(0.7, 10)).toBe("0.7");
    expect(decimalText(1, 10)).toBe("1");
    expect(decimalText(1.27, 100)).toBe("1.27");
    expect(decimalText(1.3, 100)).toBe("1.3");
    for (const level of levels)
      for (const s of seeds) {
        const l = decimalLine(level, seeded(s));
        expect(l.target).toBeGreaterThan(0);
        expect(l.target).toBeLessThan(l.ticks - 1);
        expect(l.target % l.labelEvery).not.toBe(0);
        const v = tickValue(l, l.target);
        expect(Number(decimalText(v, l.scale))).toBeCloseTo(v, 9);
        if (level === 2) expect(decimalText(v, l.scale)).toMatch(/^\d\.\d\d$/);
      }
  });
});

describe("percent-sale-dash", () => {
  it("gives whole-shekel answers and one right price", () => {
    expect(salePay(80, 25)).toBe(60);
    expect(saleSave(80, 25)).toBe(20);
    for (const level of levels)
      for (const s of seeds) {
        const q = saleQuestion(level, seeded(s));
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBe(q.ask === "pay" ? q.price * (100 - q.pct) / 100 : q.price * q.pct / 100);
        expect(q.choices).toHaveLength(3);
        expect(new Set(q.choices).size).toBe(3);
        expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
        if (level === 0) expect([50, 25, 10]).toContain(q.pct);
      }
  });
});

describe("elevator-negatives", () => {
  it("keeps every answer inside the building and computes it right", () => {
    for (const level of levels)
      for (const s of seeds) {
        const t = floorTask(level, seeded(s));
        expect(t.answer).toBeGreaterThanOrEqual(-10);
        expect(t.answer).toBeLessThanOrEqual(10);
        expect(t.answer).not.toBe(t.start);
        if (t.expr) {
          const js = t.expr.replace(/−/g, "-");
          expect(Function("return " + js)()).toBe(t.answer);
        }
        if (level === 2) expect(t.expr).toMatch(/\(−\d\)/);
      }
  });
});

describe("equation-balance", () => {
  it("reaches x = solution by always taking the offered right step", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const t = equationTask(level, rng);
        let eq = t.eq, guard = 0;
        while (!eqSolved(eq) && guard++ < 6) {
          const step = nextStep(eq)!;
          const choices = stepChoices(eq, rng);
          expect(choices).toHaveLength(3);
          expect(choices.filter((c) => sameStep(c, step))).toHaveLength(1);
          eq = applyStep(eq, step);
          expect(Number.isInteger(eq.right.c)).toBe(true);
        }
        expect(eqSolved(eq)).toBe(true);
        expect(eq.right.c).toBe(t.solution);
        expect(guard).toBeLessThanOrEqual(level === 0 ? 1 : 3);
      }
  });
});

describe("line-laser", () => {
  it("puts both targets on the grid and on the line", () => {
    expect(lineText({ n: 2, d: 1 }, -3)).toBe("y = 2x − 3");
    expect(lineText({ n: -1, d: 2 }, 0)).toBe("y = −1/2x");
    expect(lineText({ n: 0, d: 1 }, 4)).toBe("y = 4");
    for (const level of levels)
      for (const s of seeds) {
        const t = lineTask(level, seeded(s));
        const slope = SLOPES[level][t.slope];
        expect(lineHits(slope, t.b, t.points)).toBe(true);
        for (const p of t.points) { expect(Number.isInteger(p.y)).toBe(true); expect(Math.abs(p.x)).toBeLessThanOrEqual(6); expect(Math.abs(p.y)).toBeLessThanOrEqual(5); }
        if (level === 0) expect(t.points[0]).toEqual({ x: 0, y: 0 });
        // Only one slope and intercept from the level's controls fits both points.
        let fits = 0;
        for (const m of SLOPES[level]) for (let b = -5; b <= 5; b++) if (lineHits(m, b, t.points)) fits++;
        expect(fits).toBe(1);
        expect(lineY(slope, t.b, t.points[1].x)).toBe(t.points[1].y);
      }
  });
});

describe("english-picture-words", () => {
  it("offers the right word once among distinct real words", () => {
    expect(new Set(ENGLISH_WORDS.map((w) => w.en)).size).toBe(ENGLISH_WORDS.length);
    for (const w of ENGLISH_WORDS) { expect(w.alike).not.toContain(w.en); expect(w.he).toMatch(/[א-ת]/); }
    for (const level of levels)
      for (const s of seeds) {
        const r = englishRound(level, seeded(s));
        expect(r.options).toHaveLength(level === 0 ? 3 : 4);
        expect(new Set(r.options).size).toBe(r.options.length);
        expect(r.options.filter((o) => o === r.en)).toHaveLength(1);
        if (level === 0) expect(ENGLISH_WORDS.find((w) => w.en === r.en)!.level).toBe(0);
      }
  });
});

describe("hebrew-plural-sort", () => {
  it("deals six words for each tunnel and knows the tricky genders", () => {
    for (const set of GRAMMAR_SETS) expect(new Set(set.items.map((i) => i.word)).size).toBe(set.items.length);
    expect(gateOf(2, "לילה")).toBe(0);
    expect(gateOf(2, "שדה")).toBe(0);
    expect(gateOf(2, "עיר")).toBe(1);
    expect(gateOf(2, "אבן")).toBe(1);
    expect(gateOf(0, "נעליים")).toBe(1);
    expect(gateOf(1, "חנות")).toBe(1);
    for (const level of levels) {
      const w = grammarWords(level, seeded(level + 9));
      expect(w).toHaveLength(12);
      expect(w.filter((x) => x.gate === 0)).toHaveLength(6);
    }
  });
});

describe("food-chain-builder", () => {
  it("starts every chain with a plant and deals the cards out of order", () => {
    for (const c of FOOD_CHAINS) {
      expect(["plant", "seed", "flower", "algae"]).toContain(c.links[0][1]);
      expect(c.links).toHaveLength(c.level + 3);
      for (const [, kind] of c.links.slice(1)) expect(["plant", "seed", "flower", "algae"]).not.toContain(kind);
    }
    for (const level of levels)
      for (const s of seeds) {
        const r = foodChainRound(level, seeded(s));
        expect([...r.cards].sort()).toEqual([...r.links, ...(level >= 1 ? [r.decoy] : [])].map((_, i) => i)); // one extra card from the medium level
        expect(r.cards.every((v, i) => v === i)).toBe(false);
      }
  });
});

describe("world-continents-quest", () => {
  it("draws every region inside the map and clues point to real regions", () => {
    const ids = REGIONS.map((r) => r.id);
    for (const id of Object.keys(LANDS)) expect(ids).toContain(id);
    for (const id of Object.keys(OCEAN_SPOTS)) expect(REGIONS.find((r) => r.id === id)?.ocean).toBe(true);
    for (const [, id] of WORLD_CLUES) expect(ids).toContain(id);
    for (const spots of Object.values(OCEAN_SPOTS))
      for (const [lo, la] of spots) { const p = lonlat(lo, la); expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(WORLD_W); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(WORLD_H); }
    for (const level of levels)
      for (const s of seeds) {
        const q = worldQuestion(level, seeded(s));
        expect(ids).toContain(q.target);
        if (level === 0) expect(REGIONS.find((r) => r.id === q.target)!.ocean).toBe(false);
      }
  });
});
