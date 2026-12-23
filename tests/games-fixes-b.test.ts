import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { seeded } from "../src/lib/games/rng";
import {
  balanceDiff, balanceLeast, balanceRound, balanceWeights, changeRound, coverCounts, coverRound, coverRowIsExact, coverShape, coverShelf,
  euclidCut, euclidFit, euclidRound, euclidSides, euclidSteps, fillPool, fillRound, fillSums, fraction, gcd, gcdChoices,
  machinePath, machineRound, minPieces, nimMistake, nimPiles, nimRound, nimShape, nimWinningTake, OPS, panLayout, unseen, weightSize,
  type Pan,
} from "../src/lib/games/number-puzzles";

const seeds = Array.from({ length: 80 }, (_, i) => i + 1);
const levels = [0, 1, 2];

/** One level run: `rounds` boards drawn with the same memory, as the game does. */
function run<T>(rounds: number, seed: number, draw: (rng: () => number, used: Set<string>) => T): T[] {
  const rng = seeded(seed), used = new Set<string>();
  return Array.from({ length: rounds }, () => draw(rng, used));
}
const distinct = (keys: (string | number)[]) => new Set(keys.map(String)).size;

describe("unseen", () => {
  it("gives every item of a small pool once before any repeat, then starts over", () => {
    const rng = seeded(7), used = new Set<string>();
    const first = Array.from({ length: 4 }, () => unseen(used, () => Math.floor(rng() * 4), (n) => n));
    expect(distinct(first)).toBe(4);
    // The pool is used up: the next draw still returns something instead of hanging.
    expect([0, 1, 2, 3]).toContain(unseen(used, () => Math.floor(rng() * 4), (n) => n));
    expect(used.size).toBe(1);
  });
});

describe("balance-scale fixes", () => {
  it("never repeats a parcel in a run and every parcel needs at least two weights", () => {
    for (const level of levels)
      for (const s of seeds) {
        const parcels = run(5, s, (rng, used) => balanceRound(level, rng, used)).map((r) => r.parcel);
        expect(distinct(parcels)).toBe(5);
        for (const p of parcels) {
          expect(balanceWeights(level)).not.toContain(p);
          const least = balanceLeast(p, balanceWeights(level));
          expect(least).toBeGreaterThanOrEqual(2);
          expect(least).toBeLessThanOrEqual(balanceWeights(level).length);
        }
      }
  });

  it("offers many different easy parcels", () => {
    const rng = seeded(3);
    const seen = new Set(Array.from({ length: 200 }, () => balanceRound(0, rng).parcel));
    expect(seen.size).toBeGreaterThanOrEqual(10);
  });

  it("keeps the parcel and every weight inside the pan, however the weights are placed", () => {
    // Same numbers as the drawing: 320 wide, beam half-length 100, pan half-width 56, parcel 36 wide.
    const ARM = 100, PAN = 56, PARCEL = 36, room = PAN * 2 - 4;
    for (const level of levels) {
      const weights = balanceWeights(level);
      for (let code = 0; code < 3 ** weights.length; code++) {
        const pans = weights.map((_, i) => (Math.floor(code / 3 ** i) % 3) - 1) as Pan[];
        for (const tilt of [-16, 0, 16]) {
          const dx = ARM * Math.cos((tilt * Math.PI) / 180);
          for (const [centre, widths] of [
            [160 - dx, [PARCEL, ...weights.filter((_, i) => pans[i] === -1).map(weightSize)]],
            [160 + dx, weights.filter((_, i) => pans[i] === 1).map(weightSize)],
          ] as [number, number[]][]) {
            const { xs, scale } = panLayout(widths, centre, room);
            expect(scale).toBeGreaterThan(0);
            expect(scale).toBeLessThanOrEqual(1);
            xs.forEach((x, i) => {
              const half = (widths[i] * scale) / 2;
              expect(x - half).toBeGreaterThanOrEqual(centre - PAN - 1e-6);
              expect(x + half).toBeLessThanOrEqual(centre + PAN + 1e-6);
              expect(x - half).toBeGreaterThanOrEqual(0);
              expect(x + half).toBeLessThanOrEqual(320);
              // Things on a pan stand next to each other, never on top of each other.
              if (i > 0) expect(x - half).toBeGreaterThanOrEqual(xs[i - 1] + (widths[i - 1] * scale) / 2 - 1e-6);
            });
          }
        }
      }
    }
    // A sensible load is drawn at full size: a parcel beside three weights, or four weights alone.
    expect(panLayout([PARCEL, ...[1, 2, 4].map(weightSize)], 60, room).scale).toBe(1);
    expect(panLayout([1, 3, 9, 27].map(weightSize), 260, room).scale).toBeGreaterThan(0.9);
  });

  it("still reads the scale correctly", () => {
    expect(balanceDiff(13, [1, 2, 4, 8], [1, 0, 1, 1])).toBe(0);
  });
});

describe("change-maker fixes", () => {
  it("never repeats an amount in a run and never asks for a single coin", () => {
    for (const level of levels)
      for (const s of seeds) {
        const tills = run(6, s, (rng, used) => changeRound(level, rng, used));
        expect(distinct(tills.map((t) => t.paid + ":" + t.amount))).toBe(6);
        for (const t of tills) {
          expect(t.least).toBe(minPieces(t.amount, t.pieces));
          expect(t.least).toBeGreaterThanOrEqual(2);
          expect(t.limit).toBe(level === 0 ? t.least + 1 : t.least);
        }
      }
  });

  it("makes the easy level a choice: paying only in 1-shekel coins never fits on the tray", () => {
    const rng = seeded(11);
    const amounts = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const t = changeRound(0, rng);
      amounts.add(t.amount);
      expect(t.amount).toBeGreaterThan(t.limit);
    }
    expect(amounts.size).toBeGreaterThanOrEqual(12);
  });
});

describe("euclid fixes", () => {
  it("accepts only the cut that takes every whole square", () => {
    expect(euclidFit(11, 4)).toBe(2);
    expect(euclidFit(4, 11)).toBe(2);
    expect(euclidFit(6, 6)).toBe(1);
    for (const level of levels)
      for (const s of seeds) {
        const { a, b } = euclidRound(level, seeded(s));
        let w = a, h = b, cuts = 0, done = false;
        while (!done) {
          const k = euclidFit(w, h);
          expect(k).toBeGreaterThanOrEqual(1);
          expect(k).toBeLessThanOrEqual(5);
          ({ w, h, done } = euclidCut(w, h, k)!);
          cuts++;
        }
        expect(cuts).toBe(euclidSteps(a, b));
        expect(euclidSides(a, b)).toHaveLength(cuts);
        expect(euclidSides(a, b).at(-1)).toBe(gcd(a, b));
      }
  });

  it("never repeats a rectangle in a run", () => {
    for (const level of levels)
      for (const s of seeds) expect(distinct(run(4, s, (rng, used) => euclidRound(level, rng, used)).map((p) => p.a + "x" + p.b))).toBe(4);
  });

  it("asks for the common divisor among four different answers with exactly one right", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const { a, b } = euclidRound(level, rng);
        const choices = gcdChoices(a, b, rng);
        expect(choices).toHaveLength(4);
        expect(new Set(choices).size).toBe(4);
        expect(choices.filter((v) => v === gcd(a, b))).toHaveLength(1);
        expect(Math.min(...choices)).toBeGreaterThanOrEqual(1);
        expect(choices).toEqual([...choices].sort((x, y) => x - y));
      }
    expect(gcdChoices(7, 5, seeded(1))).toContain(1);
  });
});

describe("fraction-fill fixes", () => {
  const targets = (level: number) => new Set(fillPool(level).map((f) => fraction(f.target, f.den).join("/")));

  it("has at least six different target fractions on every level", () => {
    for (const level of levels) expect(targets(level).size).toBeGreaterThanOrEqual(6);
    expect(new Set(fillPool(0).map((f) => f.cups.join(","))).size).toBeGreaterThanOrEqual(3);
    expect(new Set(fillPool(1).map((f) => f.cups.join(","))).size).toBeGreaterThanOrEqual(3);
    expect(fillPool(0).some((f) => f.start > 0)).toBe(true);
    expect(fillPool(2).some((f) => f.start > 0)).toBe(true);
  });

  it("draws at least six different easy and medium targets in 100 rounds", () => {
    for (const level of [0, 1]) {
      const rng = seeded(5);
      const seen = new Set(Array.from({ length: 100 }, () => { const f = fillRound(level, rng); return fraction(f.target, f.den).join("/"); }));
      expect(seen.size).toBeGreaterThanOrEqual(6);
    }
  });

  it("never repeats a target in a run", () => {
    for (const level of levels)
      for (const s of seeds) expect(distinct(run(5, s, (rng, used) => fillRound(level, rng, used)).map((f) => fraction(f.target, f.den).join("/")))).toBe(5);
  });

  it("gives boards that need two pours or more and can be filled within the allowed pours", () => {
    for (const level of levels)
      for (const f of fillPool(level)) {
        const need = f.target - f.start;
        expect(f.start).toBeGreaterThanOrEqual(0);
        expect(f.target).toBeLessThan(f.den);
        expect(f.cups).not.toContain(need);
        expect(f.least).toBe(minPieces(need, f.cups));
        expect(f.least).toBeGreaterThanOrEqual(2);
        expect(fillSums(f.cups, f.least).has(need)).toBe(true);
        expect(f.pours - f.least).toBeGreaterThanOrEqual(0);
        expect(f.pours - f.least).toBeLessThanOrEqual(level === 0 ? 1 : 0);
        expect(f.lines).toBe(level < 2);
        // Blind play loses: the smallest cup alone never fills the board within the allowed pours.
        const small = Math.min(...f.cups);
        expect(need % small === 0 && need / small <= f.pours).toBe(false);
        // A real choice: the pours can also go wrong (too much, or out of pours while still short).
        let wrong = false;
        const walk = (sum: number, left: number) => {
          if (sum > need || (left === 0 && sum < need)) { wrong = true; return; }
          if (sum === need) return;
          for (const c of f.cups) walk(sum + c, left - 1);
        };
        walk(0, f.pours);
        expect(wrong).toBe(true);
      }
    expect(fillPool(0).some((f) => f.pours === f.least + 1)).toBe(true);
  });
});

describe("interval-cover fixes", () => {
  it("spreads the exact cover over two shelf rows or more, with no overlap inside a row", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const c = coverRound(level, rng);
        const rows = coverShelf(c, rng);
        expect(rows).toHaveLength(c.pieces.length);
        expect(Math.min(...rows)).toBe(0);
        expect(new Set(c.solution.map((i) => rows[i])).size).toBeGreaterThanOrEqual(2);
        const count = Math.max(...rows) + 1;
        expect(count).toBeLessThanOrEqual(level === 2 ? 6 : 5);
        for (let r = 0; r < count; r++) {
          const inRow = c.pieces.filter((_, i) => rows[i] === r);
          expect(inRow.length).toBeGreaterThan(0);
          // No row is the cover itself, and no two pieces of a row share a cell.
          const cells = inRow.flatMap((p) => Array.from({ length: p.b - p.a + 1 }, (_, k) => p.a + k));
          expect(new Set(cells).size).toBe(cells.length);
          const on = c.pieces.map((_, i) => rows[i] === r);
          expect(coverCounts(c.n, c.pieces, on).every((x) => x === 1) && inRow.every((p) => c.solution.includes(c.pieces.indexOf(p)))).toBe(false);
        }
      }
  });

  it("has no one-cell pieces on the long lines and still hides an exact cover", () => {
    for (const level of levels)
      for (const s of seeds) {
        const c = coverRound(level, seeded(s));
        const shape = coverShape(level);
        for (const p of c.pieces) {
          expect(p.b - p.a + 1).toBeGreaterThanOrEqual(shape.minLen);
          expect(p.b - p.a + 1).toBeLessThanOrEqual(shape.maxLen);
          expect(p.a).toBeGreaterThanOrEqual(1);
          expect(p.b).toBeLessThanOrEqual(c.n);
        }
        expect(coverCounts(c.n, c.pieces, c.pieces.map((_, i) => c.solution.includes(i))).every((x) => x === 1)).toBe(true);
        expect(c.pieces.length).toBe(c.solution.length + shape.decoys);
      }
    expect(coverShape(1).minLen).toBe(2);
    expect(coverShape(2).minLen).toBe(2);
    // The narrowest piece on a 320px phone (290px line) is still at least 40px wide.
    for (const level of levels) expect((290 / coverShape(level).n) * coverShape(level).minLen).toBeGreaterThanOrEqual(40);
  });

  it("never repeats a board in a run", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 30))
        expect(distinct(run(3, s, (rng, used) => coverRound(level, rng, used)).map((c) => c.pieces.map((p) => p.a + "-" + p.b).sort().join(" ")))).toBe(3);
  });

  it("deals 200 boards per level and no single shelf row covers the line, not even with spare pieces", () => {
    for (const level of levels) {
      // Boards where the spare pieces allow a second cover: there the old shelf could show a whole answer in one row.
      let second = 0;
      for (let s = 1; s <= 200; s++) {
        const rng = seeded(1000 + s);
        const c = coverRound(level, rng);
        const rows = coverShelf(c, rng);
        const count = Math.max(...rows) + 1;
        expect(count).toBeLessThanOrEqual(level === 2 ? 6 : 5);
        for (let r = 0; r < count; r++) {
          expect(coverRowIsExact(c, rows, r)).toBe(false);
          // Read from left to right, the pieces of a row never join into the whole line.
          const inRow = c.pieces.filter((_, i) => rows[i] === r).sort((x, y) => x.a - y.a);
          const joined = inRow.length > 0 && inRow[0].a === 1 && inRow[inRow.length - 1].b === c.n && inRow.every((p, k) => k === 0 || p.a === inRow[k - 1].b + 1);
          expect(joined).toBe(false);
        }
        // Another exact cover than the planned one exists when some piece outside the solution can start a full tiling.
        const reach = (from: number, usedSpare: boolean): boolean =>
          from > c.n ? usedSpare : c.pieces.some((p, i) => p.a === from && reach(p.b + 1, usedSpare || !c.solution.includes(i)));
        if (reach(1, false)) second++;
      }
      // The case the re-test found is really in the sample on the short line.
      if (level === 0) expect(second).toBeGreaterThan(20);
    }
  });

  it("knows a row that covers the whole line", () => {
    const c = { n: 6, pieces: [{ a: 1, b: 3 }, { a: 4, b: 6 }, { a: 1, b: 2 }, { a: 3, b: 6 }], solution: [0, 1] };
    expect(coverRowIsExact(c, [0, 0, 1, 1], 0)).toBe(true);
    expect(coverRowIsExact(c, [0, 0, 1, 1], 1)).toBe(true);
    expect(coverRowIsExact(c, [0, 1, 1, 0], 0)).toBe(false);
    expect(coverRowIsExact(c, [0, 1, 1, 0], 1)).toBe(false);
  });
});

describe("parity-nim fixes", () => {
  it("explains a lost game by the last turn where a winning take was missed", () => {
    // 7 matches, take 1 or 2: taking 1 leaves 6. The player took 2 instead.
    expect(nimMistake([{ before: 7, took: 2 }], 2)).toEqual({ before: 7, best: 1 });
    // A right first move, a wrong second one after the rival slipped.
    expect(nimMistake([{ before: 10, took: 1 }, { before: 8, took: 1 }, { before: 5, took: 1 }], 2)).toEqual({ before: 5, best: 2 });
    // From a multiple of take + 1 there is no winning take: that turn is not the mistake.
    expect(nimMistake([{ before: 8, took: 1 }, { before: 6, took: 2 }], 2)).toEqual({ before: 8, best: 2 });
    expect(nimMistake([{ before: 2, took: 1 }], 2)).toEqual({ before: 2, best: 2 });
    expect(nimMistake([{ before: 7, took: 1 }], 2)).toBeNull();
    expect(nimMistake([], 3)).toBeNull();
  });

  it("always finds the mistake when the rival took the last match", () => {
    // Every game the player can lose: the player moves at random, the rival plays perfectly when it can.
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const g = nimRound(level, rng);
        let pile = g.pile;
        const turns: { before: number; took: number }[] = [];
        let rivalWon = false;
        while (pile > 0) {
          const took = 1 + Math.floor(rng() * Math.min(g.take, pile));
          turns.push({ before: pile, took });
          pile -= took;
          if (pile === 0) break;
          pile -= nimWinningTake(pile, g.take) || 1;
          if (pile === 0) rivalWon = true;
        }
        if (!rivalWon) continue;
        const slip = nimMistake(turns, g.take)!;
        expect(slip).not.toBeNull();
        expect((slip.before - slip.best) % (g.take + 1)).toBe(0);
        expect(slip.best).toBeGreaterThanOrEqual(1);
        expect(slip.best).toBeLessThanOrEqual(g.take);
      }
  });

  it("deals different piles in a run while the level has enough of them", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) {
        const piles = run(3, s, (rng, used) => nimRound(level, rng, used)).map((g) => g.pile);
        expect(distinct(piles)).toBe(3);
        for (const p of piles) expect(p % (nimShape(level).take + 1)).not.toBe(0);
      }
  });

  it("never deals a pile twice in a level run, also after lost games", () => {
    // A run has 3 lives and 3 games to win: at most 5 games are played, and a sixth pile is dealt behind the result screen.
    const DEALS = 6;
    for (const level of levels) {
      const pool = nimPiles(level), shape = nimShape(level);
      expect(pool.length).toBeGreaterThanOrEqual(DEALS);
      for (const p of pool) {
        expect(p).toBeGreaterThanOrEqual(shape.pile[0]);
        expect(p).toBeLessThanOrEqual(shape.pile[1]);
        expect(p % (shape.take + 1)).not.toBe(0);
      }
      for (let s = 1; s <= 200; s++) {
        const piles = run(DEALS, s, (rng, used) => nimRound(level, rng, used)).map((g) => g.pile);
        expect(distinct(piles)).toBe(DEALS);
        for (const p of piles) expect(pool).toContain(p);
      }
    }
    // The easy level stays small: at most 13 matches, taking 1 or 2.
    expect(Math.max(...nimPiles(0))).toBeLessThanOrEqual(13);
  });

  it("keeps all take buttons in one row of equal columns", () => {
    const css = readFileSync("src/components/games/games/fix-parity-nim.css", "utf8");
    expect(css).toMatch(/\.nim \.nim-take \{[^}]*grid-auto-flow: column;[^}]*grid-auto-columns: minmax\(0, 1fr\)/);
    // Four buttons on a 320px phone (308.8px stage, 0.5rem padding, 0.4rem gaps): each is wider than its label "קחו 4" (about 50px).
    const pad = Number(css.match(/\.nim \.nim-take \{[^}]*padding-inline: ([\d.]+)rem/)![1]) * 16, gap = Number(css.match(/\.nim \.nim-take \{[^}]*gap: ([\d.]+)rem/)![1]) * 16;
    expect((308.8 - 2 * pad - 3 * gap) / 4).toBeGreaterThanOrEqual(60);
    expect(Number(css.match(/\.nim \.nim-take \.ag-choice \{[^}]*min-block-size: ([\d.]+)rem/)![1]) * 16).toBeGreaterThanOrEqual(44);
  });
});

describe("target-machine fixes", () => {
  it("finds a shortest list of operations that really reaches the target", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 40)) {
        const m = machineRound(level, seeded(s));
        const path = machinePath(m.start, m.target, m.ops)!;
        expect(path).toHaveLength(m.par);
        let v: number | null = m.start;
        for (const id of path) v = OPS[id].run(v!);
        expect(v).toBe(m.target);
      }
    expect(machinePath(3, 3, ["add1"])).toEqual([]);
    expect(machinePath(5, 4, ["add1", "mul2"])).toBeNull();
  });

  it("never repeats a machine in a run", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 30)) expect(distinct(run(5, s, (rng, used) => machineRound(level, rng, used)).map((m) => m.start + ">" + m.target))).toBe(5);
  });

  it("knows which operations cannot run, so the game can explain them", () => {
    expect(OPS.half.run(9)).toBeNull();
    expect(OPS.half.run(8)).toBe(4);
    expect(OPS.sub2.run(1)).toBeNull();
  });
});

describe("number-bisection fixes", () => {
  it("hides four treasures of a run in four different places", () => {
    for (const max of [15, 31, 100])
      for (const s of seeds.slice(0, 30)) {
        const secrets = run(4, s, (rng, used) => unseen(used, () => 1 + Math.floor(rng() * max), (n) => n));
        expect(distinct(secrets)).toBe(4);
      }
  });

  it("fits every board in a 349px stage: 40px tiles up to 31 numbers, 100 numbers with nothing clipped", () => {
    // Mirrors fix-number-bisection.css: the frame is 0.4rem narrower than the stage.
    const tile = (stage: number, cols: number, gap: number, pad: number) => (stage - 6.4 - 2 * pad - (cols - 1) * gap) / cols;
    expect(tile(349, 5, 4, 6.4)).toBeGreaterThanOrEqual(44);
    expect(tile(349, 7, 2, 4)).toBeGreaterThanOrEqual(44);
    expect(tile(309, 7, 2, 4)).toBeGreaterThanOrEqual(40);
    expect(tile(349, 10, 2, 2)).toBeGreaterThanOrEqual(32);
    expect(tile(308.8, 10, 2, 2)).toBeGreaterThanOrEqual(28);
    expect(10 * tile(349, 10, 2, 2) + 9 * 2 + 2 * 2).toBeLessThanOrEqual(349);
  });

  it("writes the 100 board in bold digits of 15px or more that fit their tiles", () => {
    const css = readFileSync("src/components/games/games/fix-number-bisection.css", "utf8");
    const rule = (selector: string) => css.slice(css.indexOf(selector + " {")).split("}")[0];
    /** A `clamp(a rem, b vw, c rem)` font size in CSS pixels on a phone of this width. */
    const size = (r: string, width: number) => {
      const m = r.match(/font-size: clamp\(([\d.]+)rem, ([\d.]+)vw, ([\d.]+)rem\)/)!;
      return Math.min(Math.max(Number(m[1]) * 16, (Number(m[2]) * width) / 100), Number(m[3]) * 16);
    };
    const all = rule(".nb2 .nb2-grid.is-c10 .nb2-tile"), hundred = rule('.nb2 .nb2-grid.is-c10 .nb2-tile[data-n="100"]');
    expect(css).toContain(".nb2 .nb2-grid.is-c10 { gap: 2px; padding: 2px;");
    expect(Number(all.match(/font-weight: (\d+)/)![1])).toBeGreaterThanOrEqual(700);
    const tile = (stage: number) => (stage - 6.4 - 2 * 2 - 9 * 2) / 10;
    for (const [width, stage] of [[320, 308.8], [360, 348.8], [412, 400.8]]) {
      expect(size(all, width)).toBeGreaterThanOrEqual(15);
      expect(size(hundred, width)).toBeGreaterThanOrEqual(15);
      // A bold Rubik digit is about 0.62em wide; "100" is set 0.06em tighter per digit.
      expect(2 * 0.62 * size(all, width)).toBeLessThanOrEqual(tile(stage) - 2);
      expect(3 * (0.62 - 0.06) * size(hundred, width)).toBeLessThanOrEqual(tile(stage) - 1);
    }
  });
});
