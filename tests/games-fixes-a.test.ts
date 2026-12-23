import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { seeded } from "../src/lib/games/rng";
import {
  balloonOrder, balloonRounds, balloonRule, balloonSpawn, bitsParts, bitsValue, BOND_GAP, bondMaker, bondSpawn, coordMaker, coordRange,
  LANES, ltr, METEOR_LAND, METEOR_SLOTS, METEOR_START, meteorSpeed, newRace, noRepeat, pizzaMaker, pointLabel, RACE_LENGTH, RACE_PENALTY,
  RACE_STALL, raceAnswer, raceDrive, raceMaker, raceProblem, sameValue, sumWords, tableMaker, TRAIN_MOTIFS, trainMaker,
  vaultBits, vaultMaker, vaultMoves, type Race,
} from "../src/lib/games/numbers";

const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
const levels = [0, 1, 2];
/** Width of the play field on a 360px and on a 320px phone, in CSS pixels. */
const STAGE = 349, STAGE_SMALL = 309;
const distinct = <T,>(list: T[]) => new Set(list).size;

describe("noRepeat", () => {
  it("hands out every item of a small pool before any repeat", () => {
    const rng = seeded(7);
    const next = noRepeat(() => Math.floor(rng() * 6), String);
    const first = Array.from({ length: 6 }, next);
    expect(distinct(first)).toBe(6);
    // The pool is used up: it starts again instead of hanging.
    expect(Array.from({ length: 6 }, next).every((v) => v >= 0 && v < 6)).toBe(true);
  });
});

describe("addition-race", () => {
  /** Plays one race. `pick` says whether each answer is right; `think` is the seconds spent on each answer. */
  function race(level: number, think: number, pick: (n: number) => boolean) {
    let r: Race = newRace();
    for (let n = 0; n < 500; n++) {
      r = raceDrive(r, level, think);
      if (r.rival >= RACE_LENGTH) return false;
      const right = pick(n);
      r = raceAnswer(r, right);
      if (r.me >= RACE_LENGTH) return true;
      if (r.rival >= RACE_LENGTH) return false;
      if (!right) r = raceDrive(r, level, RACE_STALL);
    }
    return false;
  }

  it("never repeats a problem inside one race", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = raceMaker(level, seeded(s));
        const run = Array.from({ length: 16 }, next);
        expect(distinct(run.map((p) => p.a + p.op + p.b))).toBe(16);
      }
  });

  it("makes blind guessing lose the race", () => {
    for (const level of levels) {
      const rng = seeded(100 + level);
      const next = raceMaker(level, rng);
      let wins = 0;
      // Always tapping the first button, three taps a second.
      for (let i = 0; i < 2000; i++) if (race(level, 0.35, () => { const q = next(); return q.choices[0] === q.answer; })) wins++;
      expect(wins / 2000).toBeLessThan(0.03);
    }
  });

  it("lets a child who thinks win, even with two slips or at a slow pace", () => {
    for (const level of levels) {
      expect(race(level, 5, (n) => n !== 3 && n !== 8)).toBe(true);
      expect(race(level, 6, (n) => n !== 4)).toBe(true);
      expect(race(level, 7, () => true)).toBe(true);
      // Six mistakes are too many: the rival jumps ahead for each one.
      expect(race(level, 5, (n) => n % 2 === 1 || n > 11)).toBe(false);
    }
  });

  it("stops the rival for a moment after three right answers in a row", () => {
    let r: Race = newRace();
    for (let i = 0; i < 3; i++) r = raceAnswer(r, true);
    expect(r.hold).toBeGreaterThan(0);
    expect(raceDrive(r, 0, 1).rival).toBe(0);
    expect(raceAnswer(newRace(), false).rival).toBe(RACE_PENALTY);
    expect(RACE_PENALTY).toBeGreaterThanOrEqual(1);
  });

  it("does not always put the answer between the two wrong choices on the hard level", () => {
    let middle = 0;
    for (const s of seeds) {
      const p = raceProblem(2, seeded(s));
      if ([...p.choices].sort((a, b) => a - b)[1] === p.answer) middle++;
    }
    expect(middle).toBeGreaterThan(5);
    expect(middle).toBeLessThan(35);
  });

  it("explains a sum in words", () => {
    expect(sumWords({ a: 7, b: 5, op: "+", answer: 12 })).toBe("7 ועוד 5 הם 12");
    expect(sumWords({ a: 12, b: 5, op: "-", answer: 7 })).toBe("12 פחות 5 הם 7");
  });
});

describe("balloon-count-pop", () => {
  it("counts differently in each of the three rounds", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rounds = balloonRounds(level, seeded(s));
        expect(rounds).toHaveLength(3);
        expect(rounds[0].seq).toEqual(balloonOrder(level));
        expect(distinct(rounds.map((r) => r.seq.join(",")))).toBe(3);
        for (const r of rounds) {
          expect(distinct(r.seq)).toBe(r.seq.length);
          for (let i = 1; i < r.seq.length; i++) expect(r.seq[i] - r.seq[i - 1]).toBe(r.step);
          expect(Math.min(...r.seq, ...r.extras)).toBeGreaterThanOrEqual(0);
          expect(Math.max(...r.seq)).toBeLessThanOrEqual(level === 0 ? 10 : 20);
          for (const e of r.extras) expect(r.seq).not.toContain(e);
        }
        if (level === 1) expect(rounds.some((r) => r.step === 2)).toBe(true);
        if (level === 2) expect(rounds.every((r) => r.step < 0)).toBe(true);
      }
    expect(balloonRule({ seq: [2, 4], step: 2, extras: [] })).toBe("סופרים קדימה בקפיצות של 2");
    expect(balloonRule({ seq: [9, 8], step: -1, extras: [] })).toBe("סופרים לאחור");
  });

  it("keeps one balloon per lane and one copy of each number, with the wanted number always up", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 15)) {
        const rng = seeded(s);
        const [, round] = balloonRounds(level, rng);
        let live: { lane: number; n: number }[] = [];
        for (let popped = 0; popped < round.seq.length; popped++) {
          for (let tick = 0; tick < 8; tick++) {
            const b = balloonSpawn(round, popped, live, rng);
            if (b) live.push(b);
            expect(distinct(live.map((x) => x.lane))).toBe(live.length);
            expect(distinct(live.map((x) => x.n))).toBe(live.length);
            expect(live.map((x) => x.n)).toContain(round.seq[popped]);
            // Some balloons float away between spawns.
            if (rng() < 0.3 && live.length) live.splice(Math.floor(rng() * live.length), 1);
          }
          if (!live.some((x) => x.n === round.seq[popped])) live.push(balloonSpawn(round, popped, live, rng)!);
          // More than the wanted balloon is up, so there is something to choose from.
          if (popped < round.seq.length - 1) expect(live.length).toBeGreaterThan(1);
          live = live.filter((x) => x.n !== round.seq[popped]);
        }
      }
  });

  it("uses lanes wider than a balloon, also on a 320px phone", () => {
    for (let i = 1; i < LANES.length; i++) {
      // Balloon width in fix-balloon-count-pop.css: clamp(3.2rem, 15.5vw, 4.4rem).
      expect(((LANES[i] - LANES[i - 1]) / 100) * STAGE_SMALL).toBeGreaterThan(Math.max(51.2, 0.155 * 320));
      expect(((LANES[i] - LANES[i - 1]) / 100) * STAGE).toBeGreaterThan(Math.max(51.2, 0.155 * 360));
    }
  });
});

describe("binary-lock", () => {
  it("never repeats a code inside one level run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = vaultMaker(level, seeded(s));
        // Eight vaults and at most two lost ones.
        expect(distinct(Array.from({ length: 10 }, next))).toBe(10);
      }
    const all = vaultMaker(0, seeded(3));
    expect(Array.from({ length: 15 }, all).sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it("names the switches of a code", () => {
    expect(bitsParts(13)).toEqual([8, 4, 1]);
    expect(bitsParts(32)).toEqual([32]);
    expect(bitsParts(63).reduce((a, b) => a + b, 0)).toBe(63);
  });

  it("gives enough moves to think and too few to flip switches blindly", () => {
    for (const level of levels) {
      const n = vaultBits(level), budget = vaultMoves(level);
      // A player who knows the answer needs one move per switch and may slip twice.
      expect(budget).toBeGreaterThanOrEqual(n + 4);
      const rng = seeded(50 + level);
      const next = vaultMaker(level, rng);
      let wins = 0;
      for (let run = 0; run < 1500; run++) {
        let opened = 0, lives = 3;
        while (opened < 8 && lives > 0) {
          const target = next();
          const bits: boolean[] = Array(n).fill(false);
          let ok = false;
          for (let m = 0; m < budget && !ok; m++) {
            const i = Math.floor(rng() * n);
            bits[i] = !bits[i];
            ok = bitsValue(bits) === target;
          }
          if (ok) opened++; else lives--;
        }
        if (opened >= 8) wins++;
      }
      expect(wins / 1500).toBeLessThan(0.03);
    }
  });
});

describe("coordinate-hunt", () => {
  it("never asks for the same point twice in one run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = coordMaker(level, seeded(s));
        expect(distinct(Array.from({ length: 12 }, next).map(pointLabel))).toBe(12);
      }
  });

  it("keeps every grid cell finger sized on a 360px phone", () => {
    for (const level of levels) {
      const { min, max } = coordRange(level);
      // The grid is drawn with half a cell of margin: span + 1.1 cells across the field.
      expect(STAGE / (max - min + 1.1)).toBeGreaterThanOrEqual(40);
    }
    expect(coordRange(2).min).toBeLessThan(0);
  });

  it("already uses the whole width of a 320px phone, where eight columns cannot be 40px wide", () => {
    // The stage of a 320px phone is 308.8px wide (0.35rem of shell padding on each side) and clips what is wider.
    const stage = 320 - 2 * 0.35 * 16;
    const css = readFileSync("src/components/games/games/fix-coordinate-hunt.css", "utf8");
    expect(css).toMatch(/\.ch \.ch-field \{ inline-size: min\(100%,/);
    const { min, max } = coordRange(1);
    const columns = max - min + 1;
    expect(columns).toBe(8);
    // Even with no room at all for the axis numbers a column is under 40px, so the half-cell margin stays.
    expect(stage / columns).toBeLessThan(40);
    expect(stage / (columns + 0.1)).toBeGreaterThanOrEqual(38);
    // The other two levels are 40px or more on the same phone.
    for (const level of [0, 2]) expect(stage / (coordRange(level).max - coordRange(level).min + 1.1)).toBeGreaterThanOrEqual(40);
  });

  it("isolates a point so it stays left to right inside Hebrew text", () => {
    expect(ltr(pointLabel({ x: -3, y: 2 }))).toBe("\u2066(-3, 2)\u2069");
  });
});

describe("fraction-pizza-shop", () => {
  it("never orders the same fraction twice in one run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = pizzaMaker(level, seeded(s));
        // Ten orders and one lost one: the hardest level has eleven different orders.
        const run = Array.from({ length: 11 }, next);
        expect(distinct(run.map((o) => o.order.n + "/" + o.order.d))).toBe(11);
        for (const o of run) {
          expect(o.pizzas).toHaveLength(3);
          expect(o.pizzas.filter((p) => sameValue(p, o.order))).toEqual([o.right]);
          for (const p of o.pizzas) { expect(p.n).toBeGreaterThan(0); expect(p.n).toBeLessThan(p.d); }
          if (level < 2) expect(o.right).toEqual(o.order);
          if (level === 2) { expect(o.right.d).toBeGreaterThan(o.order.d); expect(o.right.d).toBeLessThanOrEqual(12); }
        }
      }
  });

  it("puts the right pizza in every position", () => {
    for (const level of levels) {
      const next = pizzaMaker(level, seeded(11 + level));
      const spots = new Set(Array.from({ length: 12 }, next).map((o) => o.pizzas.indexOf(o.right)));
      expect(spots.size).toBe(3);
    }
  });
});

describe("number-bond-catch", () => {
  it("asks ten different questions in a run on every level", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = bondMaker(level, seeded(s));
        const run = Array.from({ length: 10 }, next);
        expect(distinct(run.map((b) => b.whole + ":" + b.part))).toBe(10);
        for (const b of run) expect(b.part + b.missing).toBe(b.whole);
      }
  });

  it("drops the right number on request and never into a lane that is still busy at the top", () => {
    const rng = seeded(5);
    const b = { whole: 10, part: 4, missing: 6 };
    expect(bondSpawn(b, [], true, rng)!.n).toBe(6);
    for (let i = 0; i < 50; i++) expect(bondSpawn(b, [], false, rng)!.n).not.toBe(6);
    const busy = [0, 1, 2, 3].map((lane) => ({ lane, y: BOND_GAP - 1, n: 1 }));
    for (let i = 0; i < 20; i++) expect(bondSpawn(b, busy, false, rng)!.lane).toBe(4);
    expect(bondSpawn(b, [...busy, { lane: 4, y: 0, n: 2 }], true, rng)).toBeNull();
    expect(bondSpawn(b, [...busy, { lane: 4, y: BOND_GAP, n: 2 }], true, rng)!.lane).toBe(4);
  });

  it("keeps falling numbers apart: wider lanes than a number, and a gap taller than one", () => {
    // A falling number is 3.2rem (51.2px) wide and high; the field is at least 18rem (288px) high.
    for (let i = 1; i < LANES.length; i++) expect(((LANES[i] - LANES[i - 1]) / 100) * STAGE_SMALL).toBeGreaterThan(51.2);
    expect((BOND_GAP / 100) * 288).toBeGreaterThan(51.2);
  });
});

describe("pattern-train", () => {
  const motifOf = (rule: string[]) => rule.map((t) => rule.indexOf(t)).join("");

  it("centres the shape in its answer button without one-sided margins", () => {
    const css = readFileSync("src/components/games/games/fix-pattern-train.css", "utf8");
    // The site resets svg to display:block, so a shape in a plain button sticks to the start edge (the right, in Hebrew).
    expect(css).toMatch(/\.pt \.pt-choices \.ag-choice \{[^}]*display: grid;[^}]*place-items: center;/);
    const rules = css.split("}").filter((r) => r.includes(".pt-choices"));
    for (const r of rules) expect(r).not.toMatch(/margin-(inline-start|inline-end|left|right)|padding-(inline-start|inline-end|left|right)|text-align: (start|end|left|right)/);
  });

  it("never repeats a train in one run and uses every motif of the level", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = trainMaker(level, seeded(s));
        const run = Array.from({ length: 12 }, next);
        expect(distinct(run.map((p) => p.seq.join(",") + "@" + p.gap))).toBe(12);
        if (level < 2) expect(distinct(run.map((p) => motifOf(p.rule)))).toBe(TRAIN_MOTIFS[level].length);
      }
  });

  it("varies the easy level: several motifs, lengths, gap places and answers", () => {
    for (const s of seeds) {
      const next = trainMaker(0, seeded(s));
      const run = Array.from({ length: 10 }, next);
      expect(distinct(run.map((p) => motifOf(p.rule)))).toBeGreaterThanOrEqual(4);
      expect(distinct(run.map((p) => p.seq.length))).toBeGreaterThanOrEqual(2);
      expect(distinct(run.map((p) => p.seq.length - p.gap))).toBeGreaterThanOrEqual(3);
      // The answer is not always the first car of the train.
      expect(run.some((p) => p.answer !== p.seq[0])).toBe(true);
      expect(run.some((p) => p.gap < p.seq.length - 1)).toBe(true);
    }
  });

  it("offers only cargo from the train, shows one whole period beside the gap and fits a phone", () => {
    for (const level of [0, 1])
      for (const s of seeds) {
        const next = trainMaker(level, seeded(s));
        for (let i = 0; i < 12; i++) {
          const p = next();
          const period = p.rule.length;
          for (const c of p.choices) expect(p.seq).toContain(c);
          expect(p.choices).toContain(p.answer);
          expect(distinct(p.choices)).toBe(p.choices.length);
          expect(p.choices.length).toBe(Math.min(3, distinct(p.seq)));
          for (let k = period; k < p.seq.length; k++) expect(p.seq[k]).toBe(p.seq[k - period]);
          expect(p.gap >= period || p.seq.length - 1 - p.gap >= period).toBe(true);
          if (level === 0) expect(p.gap).toBeGreaterThanOrEqual(period);
          expect(p.seq.length).toBeLessThanOrEqual(7);
        }
      }
  });

  it("moves the gap in number trains and does not always put the answer in the middle of the choices", () => {
    const next = trainMaker(2, seeded(9));
    const run = Array.from({ length: 60 }, next);
    expect(distinct(run.map((p) => p.gap))).toBe(3);
    for (const p of run) {
      const nums = p.seq.map(Number);
      for (let i = 1; i < nums.length; i++) expect(nums[i] - nums[i - 1]).toBe(p.step);
      expect(p.choices).toHaveLength(3);
      expect(distinct(p.choices)).toBe(3);
      // A wrong choice is never a number that already rides on the train.
      for (const c of p.choices) if (c !== p.answer) expect(p.seq).not.toContain(c);
    }
    const middle = run.filter((p) => p.choices.map(Number).sort((a, b) => a - b)[1] === Number(p.answer)).length;
    expect(middle).toBeGreaterThan(5);
    expect(middle).toBeLessThan(55);
  });
});

describe("times-table-meteors", () => {
  it("never repeats a pair of factors in one run, in either order", () => {
    for (const level of levels)
      for (const s of seeds) {
        const next = tableMaker(level, seeded(s));
        // Twelve questions and at most two lost ones.
        const run = Array.from({ length: 14 }, next);
        expect(distinct(run.map((q) => Math.min(q.a, q.b) + "x" + Math.max(q.a, q.b)))).toBe(14);
        for (const q of run) expect([...q.wave].sort((a, b) => a - b)).toEqual([q.answer, ...q.decoys].sort((a, b) => a - b));
      }
  });

  it("puts the answer in every column over a run", () => {
    const next = tableMaker(1, seeded(4));
    expect(distinct(Array.from({ length: 30 }, next).map((q) => q.wave.indexOf(q.answer)))).toBe(4);
  });

  it("lands an easy meteor in about ten seconds and speeds up with the level", () => {
    const seconds = (level: number, round: number) => (METEOR_LAND - METEOR_START) / meteorSpeed(level, round);
    expect(seconds(0, 0)).toBeGreaterThanOrEqual(9.5);
    expect(seconds(0, 0)).toBeLessThanOrEqual(12);
    expect(seconds(0, 11)).toBeGreaterThanOrEqual(8.5);
    expect(seconds(1, 0)).toBeLessThan(seconds(0, 0));
    expect(seconds(2, 0)).toBeLessThan(seconds(1, 0));
    expect(seconds(2, 11)).toBeGreaterThanOrEqual(5.5);
    // A meteor appears fully inside the field: its centre is below the top edge by more than half its height.
    expect((METEOR_START / 100) * 288).toBeGreaterThan(20);
  });

  it("keeps the four columns apart on a 320px phone", () => {
    // Meteor width in fix-times-table-meteors.css: clamp(3.4rem, 15vw, 4.6rem); the game shifts a column by at most 1.5%.
    for (let i = 1; i < METEOR_SLOTS.length; i++)
      expect(((METEOR_SLOTS[i] - METEOR_SLOTS[i - 1] - 3) / 100) * STAGE_SMALL).toBeGreaterThan(54.4);
  });
});
