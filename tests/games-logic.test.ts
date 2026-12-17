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
