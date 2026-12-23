import { describe, expect, it } from "vitest";
import { seeded } from "../src/lib/games/rng";
import {
  angleDeck, angleDecoys, angleHit, angleKind, applyStep, BALLOON_GAP, decimalKey, decimalLine, equationTask, equationText, floorKey, floorTask, floorWhy,
  isSolved, lineHits, lineKey, lineTask, ltr, nextStep, saleKey, saleQuestion, saleWhy, SALE_ITEMS, sameStep, SLOPES, stepChoices, stepLabel, stepText, stepWhy,
  tickValue, valueAsk, valueWhy, type Equation, type Step,
} from "../src/lib/games/algebra";
import {
  clockChoices, clockDeck, clockDigital, clockHands, clockSeconds, clockStart, clockTimes, estimateKey, estimateQuestion, LENGTHS, moneyCaption, moneyFor,
  numberWords, placeParts, placeTask, sameShare, sameTime, shareFact, shareKey, shareQuestion, shareWhy, shopPrice, WEIGHTS,
  barConfirm, confirmBarred, fewestPieces, TRAY_COLUMNS, trayPlaces, trayState, WRONG_HOLD_MS,
} from "../src/lib/games/measures";

const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
const levels = [0, 1, 2];
/** Plays one level run the way the games do: every question is added to `used` before the next is drawn. */
function run<T>(count: number, draw: (used: Set<string>, previous: T | undefined) => T, key: (t: T) => string): string[] {
  const used = new Set<string>(), keys: string[] = [];
  let previous: T | undefined;
  for (let i = 0; i < count; i++) {
    const t = draw(used, previous);
    keys.push(key(t));
    used.add(key(t));
    previous = t;
  }
  return keys;
}
const distinct = (keys: string[]) => new Set(keys).size;
const LRI = "\u2066", PDI = "\u2069";

describe("elevator-negatives", () => {
  it("never repeats a task in a run of 13 passengers and never ends twice in a row on one floor", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const tasks: { start: number; answer: number }[] = [];
        const keys = run(13, (used, p) => { const t = floorTask(level, rng, p?.answer, used); tasks.push(t); return t; }, floorKey);
        expect(distinct(keys)).toBe(13);
        for (let i = 1; i < tasks.length; i++) expect(tasks[i].answer).not.toBe(tasks[i - 1].answer);
      }
  });
  it("explains the right floor with numbers that read left to right", () => {
    expect(floorWhy({ start: -3, answer: 2, text: "" })).toBe("מקומה " + ltr("−3") + " עולים 5 ומגיעים לקומה " + ltr("2"));
    expect(floorWhy({ start: 2, answer: -4, text: "" })).toContain("יורדים 6");
    const why = floorWhy({ start: 2, answer: 5, text: "", expr: "2 − (−3)" });
    expect(why).toContain(LRI + "2 − (−3) = 5" + PDI);
    for (const level of levels)
      for (const s of seeds) {
        const w = floorWhy(floorTask(level, seeded(s)));
        // Every minus sign sits inside a left-to-right isolate, so "−3" is never drawn as "3−".
        expect(w.replace(/\u2066[^\u2069]*\u2069/g, "")).not.toContain("−");
        expect(w.length).toBeLessThanOrEqual(80);
      }
  });
});

describe("equation-balance", () => {
  const eq = (lx: number, lc: number, rx: number, rc: number): Equation => ({ left: { x: lx, c: lc }, right: { x: rx, c: rc } });
  it("offers no giveaway: every option is done to both sides and the wrong ones are believable", () => {
    const labels = (e: Equation) => stepChoices(e, seeded(1)).map(stepLabel).sort();
    expect(labels(eq(3, 4, 0, 19))).toEqual(["+ 4", "− 19", "− 4"].sort()); // right number wrong operation, right operation wrong number
    expect(labels(eq(3, 0, 0, 15))).toEqual(["÷ 3", "× 3", "− 3"].sort());
    expect(labels(eq(5, 3, 2, 12))).toEqual(["− 2x", "+ 2x", "− 2"].sort());
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        let e = equationTask(level, rng).eq, guard = 0;
        while (!isSolved(e) && guard++ < 6) {
          const right = nextStep(e)!;
          const choices = stepChoices(e, rng);
          expect(choices).toHaveLength(3);
          expect(new Set(choices.map(stepLabel)).size).toBe(3);
          for (const c of choices) {
            expect(c.both).toBe(true);
            expect(stepText(c)).not.toContain("בצד אחד");
            expect(c.n).toBeGreaterThan(0);
            if (!sameStep(c, right)) expect(wrongStepIsUseless(e, c)).toBe(true);
          }
          e = applyStep(e, right);
        }
      }
  });
  /** How many right steps are still needed; 9 when the equation has left the form the game can solve. */
  function stepsLeft(e: Equation): number {
    let n = 0;
    for (let cur = e; !isSolved(cur); cur = applyStep(cur, nextStep(cur)!)) if (++n > 8 || cur.left.x <= 0 || !Number.isInteger(cur.left.x)) return 9;
    return n;
  }
  /** A wrong option is never a second way forward: after it, at least as many steps are needed as before. */
  const wrongStepIsUseless = (e: Equation, s: Step) => stepsLeft(applyStep(e, s)) >= stepsLeft(e);
  it("asks for the value of x after the last step, with one right value among three", () => {
    const v = valueAsk(eq(1, 5, 0, 12), seeded(3))!;
    expect(v.text).toBe("12 − 5");
    expect(v.answer).toBe(7);
    expect(v.choices).toContain(17); // adding instead of subtracting
    expect(valueWhy(v)).toBe(ltr("12 − 5 = 7") + ", ולכן " + ltr("x = 7"));
    expect(valueAsk(eq(3, 0, 0, 15), seeded(3))!.text).toBe("15 ÷ 3");
    expect(valueAsk(eq(3, 4, 0, 19), seeded(3))).toBeNull(); // not the last step yet
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const t = equationTask(level, rng);
        let e = t.eq, asked = 0, guard = 0;
        while (!isSolved(e) && guard++ < 6) {
          const ask = valueAsk(e, rng);
          if (ask) {
            asked++;
            expect(ask.answer).toBe(t.solution);
            expect(new Set(ask.choices).size).toBe(3);
            expect(ask.choices.filter((c) => c === ask.answer)).toHaveLength(1);
            expect(isSolved(applyStep(e, nextStep(e)!))).toBe(true);
          }
          e = applyStep(e, nextStep(e)!);
        }
        expect(asked).toBe(1);
      }
  });
  it("explains the right step and never repeats an equation in a run", () => {
    expect(stepWhy(eq(1, 3, 0, 9))).toBe("כדי לבטל " + ltr("+3") + " מחסרים 3 משני הצדדים");
    expect(stepWhy(eq(2, -4, 0, 6))).toBe("כדי לבטל " + ltr("−4") + " מוסיפים 4 לשני הצדדים");
    expect(stepWhy(eq(3, 0, 0, 15))).toContain("מחלקים את שני הצדדים ב־3");
    expect(stepWhy(eq(5, 3, 2, 12))).toContain("מחסרים " + ltr("2x") + " משני הצדדים");
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        expect(distinct(run(11, (used) => equationTask(level, rng, used), (t) => equationText(t.eq)))).toBe(11);
      }
  });
});

describe("angle-arm", () => {
  it("deals a run without repeats, with one right angle and one straight angle at the naming level", () => {
    for (const s of seeds) {
      const deck = angleDeck(0, seeded(s));
      expect(deck.length).toBeGreaterThanOrEqual(12);
      expect(new Set(deck.map((a) => a.deg + ":" + a.rot)).size).toBe(deck.length);
      // No angle size comes twice in a run (a second right angle used to come, turned differently).
      expect(new Set(deck.map((a) => a.deg)).size).toBe(deck.length);
      expect(new Set(deck.map((a) => a.rot)).size).toBeGreaterThanOrEqual(12);
      expect(deck.filter((a) => a.deg === 90)).toHaveLength(1);
      expect(deck.filter((a) => a.deg === 180)).toHaveLength(1);
      // The game deals from the end: the ten rounds of a clean run hold every kind of angle.
      const firstTen = deck.slice(-10).map((a) => angleKind(a.deg));
      expect(new Set(firstTen)).toEqual(new Set(["acute", "right", "obtuse", "straight"]));
      expect(firstTen.filter((k) => k === "acute")).toHaveLength(4);
      expect(firstTen.filter((k) => k === "obtuse")).toHaveLength(4);
      // Sizes that can be told apart by eye: nothing close to a right or a straight angle except the angle itself.
      for (const a of deck) if (a.deg !== 90 && a.deg !== 180) { expect(Math.abs(a.deg - 90)).toBeGreaterThanOrEqual(15); expect(a.deg).toBeLessThanOrEqual(160); }
      expect(new Set(deck.filter((a) => angleKind(a.deg) === "acute" || angleKind(a.deg) === "obtuse").map((a) => a.deg)).size).toBe(11);
      for (const level of [1, 2]) {
        const d = angleDeck(level, seeded(s)).map((a) => a.deg);
        expect(new Set(d).size).toBe(d.length);
        expect(d.length).toBeGreaterThanOrEqual(12);
      }
    }
  });
  it("shows three more balloons that never overlap the target or each other", () => {
    for (const level of [1, 2])
      for (const s of seeds)
        for (const { deg } of angleDeck(level, seeded(s))) {
          const decoys = angleDecoys(level, deg, seeded(s + deg));
          expect(decoys).toHaveLength(3);
          const all = [deg, ...decoys].sort((a, b) => a - b);
          for (let i = 1; i < all.length; i++) expect(all[i] - all[i - 1]).toBeGreaterThanOrEqual(BALLOON_GAP);
          // An arm that hits the target never also counts as a hit on another balloon.
          for (const d of decoys) { expect(angleHit(level, d, deg)).toBe(false); expect(d).toBeGreaterThanOrEqual(10); expect(d).toBeLessThanOrEqual(170); }
          // One balloon is a close neighbour, so the angle has to be read.
          expect(Math.min(...decoys.map((d) => Math.abs(d - deg)))).toBeLessThanOrEqual(BALLOON_GAP + 10);
        }
  });
});

describe("decimal-rocket-landing", () => {
  it("never asks a number twice in a run of 13 landings", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const keys = run(13, (used, p) => decimalLine(level, rng, p ? tickValue(p, p.target) : undefined, used), decimalKey);
        expect(distinct(keys)).toBe(13);
      }
  });
  it("keeps the medium line to two units so the ticks are far enough apart for a finger", () => {
    for (const s of seeds) {
      expect(decimalLine(1, seeded(s)).ticks).toBe(21);
      expect(decimalLine(0, seeded(s)).ticks).toBe(11);
    }
    expect(new Set(seeds.map((s) => decimalLine(0, seeded(s)).start)).size).toBeGreaterThan(2);
  });
});

describe("line-laser", () => {
  it("has eleven lines through the origin at the easy level and no repeat in a run", () => {
    expect(SLOPES[0].map((s) => s.n)).toEqual([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    const seen = new Set<string>();
    for (const s of seeds) {
      const rng = seeded(s);
      const keys = run(10, (used, p) => lineTask(0, rng, p ? lineKey(p) : undefined, used), lineKey);
      expect(distinct(keys)).toBe(10);
      keys.forEach((k) => seen.add(k));
    }
    expect(seen.size).toBe(11);
    for (const level of [1, 2])
      for (const s of seeds) {
        const rng = seeded(s);
        expect(distinct(run(10, (used, p) => lineTask(level, rng, p ? lineKey(p) : undefined, used), lineKey))).toBe(10);
      }
  });
  it("keeps every easy target on the grid and on exactly one line", () => {
    for (const s of seeds) {
      const t = lineTask(0, seeded(s));
      expect(t.points[0]).toEqual({ x: 0, y: 0 });
      expect(t.points[1].x).not.toBe(0);
      expect(Math.abs(t.points[1].y)).toBeLessThanOrEqual(5);
      expect(SLOPES[0].filter((m) => lineHits(m, 0, t.points))).toHaveLength(1);
    }
  });
});

describe("percent-sale-dash", () => {
  it("ties the price to the product and never repeats a question or shows one product twice in a row", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const sales: ReturnType<typeof saleQuestion>[] = [];
        const keys = run(14, (used, p) => { const q = saleQuestion(level, rng, p ? saleKey(p) : undefined, used, p?.item); sales.push(q); return q; }, saleKey);
        expect(distinct(keys)).toBe(14);
        for (const [i, q] of sales.entries()) {
          const it = SALE_ITEMS[q.item];
          expect(q.price).toBeGreaterThanOrEqual(it.min);
          expect(q.price).toBeLessThanOrEqual(it.max);
          expect(Number.isInteger(q.answer)).toBe(true);
          if (level === 0) expect(it.max).toBeLessThanOrEqual(400);
          if (i) expect(q.item).not.toBe(sales[i - 1].item);
        }
      }
    const laptop = SALE_ITEMS.find((i) => i.name === "מחשב נייד")!, book = SALE_ITEMS.find((i) => i.name === "ספר")!;
    expect(laptop.min).toBeGreaterThan(1000);
    expect(book.max).toBeLessThanOrEqual(120);
  });
  it("explains the worked answer", () => {
    expect(saleWhy({ item: 0, price: 80, pct: 25, ask: "pay", answer: 60, choices: [] })).toBe("25% מ־80 הם 20 ₪, לכן משלמים 60 ₪");
    expect(saleWhy({ item: 0, price: 80, pct: 25, ask: "save", answer: 20, choices: [] })).toBe("25% מ־80 הם 20 ₪, לכן חוסכים 20 ₪");
  });
});

describe("clock-time-rush", () => {
  it("deals every time of the level once before any repeats", () => {
    expect(clockTimes(0)).toHaveLength(12);
    expect(clockTimes(1)).toHaveLength(24);
    expect(clockTimes(2)).toHaveLength(48);
    for (const level of levels)
      for (const s of seeds) {
        const deck = clockDeck(level, seeded(s));
        expect(new Set(deck.map(clockDigital)).size).toBe(deck.length);
        expect(deck.length).toBeGreaterThanOrEqual(12); // ten trains and two missed ones
      }
    expect(new Set(seeds.map((s) => clockDigital(clockDeck(0, seeded(s))[0]))).size).toBeGreaterThan(4);
  });
  it("offers one right ticket, and the swapped-hands reading where it exists", () => {
    for (const level of levels)
      for (const s of seeds)
        for (const time of clockTimes(level)) {
          const choices = clockChoices(level, seeded(s), time);
          expect(choices).toHaveLength(level === 2 ? 4 : 3);
          expect(choices.filter((c) => sameTime(c, time))).toHaveLength(1);
          expect(new Set(choices.map(clockDigital)).size).toBe(choices.length);
        }
    expect(clockChoices(2, seeded(1), { h: 3, m: 0 }).map(clockDigital)).toContain("12:15");
    expect(clockChoices(1, seeded(1), { h: 6, m: 0 }).map(clockDigital)).toContain("12:30");
    // On the easy level every ticket is a whole hour: a quarter-hour ticket would be an obvious odd one out.
    for (const s of seeds) for (const time of clockTimes(0)) for (const c of clockChoices(0, seeded(s), time)) expect(c.m).toBe(0);
  });
  it("starts the hands of a set-the-clock round away from the answer and says where they belong", () => {
    for (const level of levels)
      for (const s of seeds)
        for (const time of clockTimes(level)) {
          const start = clockStart(time, seeded(s));
          expect(start.h).not.toBe(time.h);
          expect(start.m).not.toBe(time.m);
          expect(start.h).toBeGreaterThanOrEqual(1);
          expect(start.h).toBeLessThanOrEqual(12);
        }
    expect(clockHands({ h: 7, m: 0 })).toBe("המחוג הקצר על 7 והארוך על 12");
    expect(clockHands({ h: 7, m: 30 })).toBe("המחוג הקצר בין 7 ל־8 והארוך על 6");
    expect(clockHands({ h: 12, m: 45 })).toBe("המחוג הקצר קרוב ל־1 והארוך על 9");
    for (const level of levels) expect(clockSeconds(level, true)).toBeGreaterThan(clockSeconds(level, false));
  });
});

describe("measure-estimate", () => {
  it("never repeats a question in a run of 13 and has wide pools", () => {
    expect(LENGTHS.length).toBeGreaterThanOrEqual(28);
    expect(new Set(LENGTHS.map((l) => l[0])).size).toBe(LENGTHS.length);
    expect(WEIGHTS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(WEIGHTS.map((w) => w[0])).size).toBe(WEIGHTS.length);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const keys = run(13, (used, p) => estimateQuestion(level, rng, p ? estimateKey(p) : undefined, used), estimateKey);
        expect(distinct(keys)).toBe(13);
      }
  });
  it("explains every answer", () => {
    for (const level of levels)
      for (const s of seeds) {
        const q = estimateQuestion(level, seeded(s));
        expect(q.why.length).toBeGreaterThan(10);
        expect(q.why.length).toBeLessThanOrEqual(80);
        if (q.kind === "compare") {
          expect(q.why.startsWith("המירו לאותה יחידה: ")).toBe(true);
          expect(q.why.includes("שניהם שווים")).toBe(q.answer === "equal");
        } else expect(q.why).toContain(q.answer);
      }
  });
});

describe("place-value-factory", () => {
  it("says numbers in correct Hebrew words", () => {
    expect(numberWords(37)).toBe("שלושים ושבע");
    expect(numberWords(11)).toBe("אחת עשרה");
    expect(numberWords(12)).toBe("שתים עשרה");
    expect(numberWords(40)).toBe("ארבעים");
    expect(numberWords(405)).toBe("ארבע מאות וחמש");
    expect(numberWords(327)).toBe("שלוש מאות עשרים ושבע");
    expect(numberWords(315)).toBe("שלוש מאות וחמש עשרה");
    expect(numberWords(120)).toBe("מאה ועשרים");
    expect(numberWords(200)).toBe("מאתיים");
    expect(numberWords(1964)).toBe("אלף תשע מאות שישים וארבע");
    expect(numberWords(2005)).toBe("אלפיים וחמש");
    expect(new Set(Array.from({ length: 999 }, (_, i) => numberWords(i + 1))).size).toBe(999);
    expect(placeParts(405, 3)).toEqual([400, 5]);
  });
  it("never shows the target as digits to copy and never repeats a target in a run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const tasks: ReturnType<typeof placeTask>[] = [];
        const keys = run<ReturnType<typeof placeTask>>(11, (used, p) => { const t = placeTask(level, rng, p?.target, used); tasks.push(t); return t; }, (t) => String(t.target));
        expect(distinct(keys)).toBe(11);
        for (const t of tasks) {
          expect(t.prompt).not.toBe(String(t.target));
          // A round number such as 200 has a single part and nothing to place.
          expect(placeParts(t.target, t.places).length).toBeGreaterThanOrEqual(2);
          if (t.form === "words") expect(t.prompt).toBe(numberWords(t.target));
          else {
            const parts = t.prompt.split(" + ").map((p) => Number(p.replace(/,/g, "")));
            expect(parts.reduce((a, b) => a + b, 0)).toBe(t.target);
            expect(parts.length).toBeGreaterThanOrEqual(2);
            // Not largest-first: that order would only need copying the digits.
            expect(parts.every((v, i) => i === 0 || v < parts[i - 1])).toBe(false);
          }
          if (level === 2) expect(t.form).toBe("sum");
        }
      }
    const forms = new Set(seeds.map((s) => placeTask(0, seeded(s)).form));
    expect(forms).toEqual(new Set(["words", "sum"]));
  });
});

describe("remainder-share", () => {
  it("never shares the same treasure twice in a run of 13", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const keys = run(13, (used, p) => shareQuestion(level, rng, p?.total, used), shareKey);
        expect(distinct(keys)).toBe(13);
      }
  });
  it("explains what is wrong with a chosen answer", () => {
    const q = { total: 26, groups: 5, answer: { q: 5, r: 1 }, choices: [] };
    expect(shareWhy(q, { q: 4, r: 6 })).toBe("נשארו 6 מטבעות, ואפשר לתת לכל פיראט עוד אחד");
    expect(shareWhy(q, { q: 6, r: 1 })).toBe(ltr("5 × 6 + 1 = 31") + ", ולא 26. נכון: " + ltr("26 : 5 = 5") + " (שארית 1)");
    expect(shareFact({ ...q, total: 25, answer: { q: 5, r: 0 } })).toBe(ltr("25 : 5 = 5"));
    for (const level of levels)
      for (const s of seeds) {
        const sq = shareQuestion(level, seeded(s));
        for (const c of sq.choices) if (!sameShare(c, sq.answer)) expect(shareWhy(sq, c).length).toBeLessThanOrEqual(80);
      }
  });
});

describe("shekel-shop", () => {
  it("labels agorot coins as agorot and never repeats a price in a run", () => {
    expect(moneyFor(2).map(moneyCaption)).toEqual(["10 אג׳", "50 אג׳", "1 ₪", "2 ₪", "5 ₪", "10 ₪", "20 ₪"]);
    expect(new Set(moneyFor(2).map(moneyCaption)).size).toBe(7);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        expect(distinct(run(11, (used, p) => shopPrice(level, rng, p, used), String))).toBe(11);
      }
  });
});

describe("second round: shekel-shop tray", () => {
  /** Every price a level can ask, in agorot. */
  const prices = (level: number) =>
    level === 0 ? Array.from({ length: 17 }, (_, i) => (i + 3) * 100)
      : level === 1 ? Array.from({ length: 79 }, (_, i) => (i + 21) * 100)
        : Array.from({ length: 39 }, (_, i) => i + 2).flatMap((sh) => Array.from({ length: 9 }, (_, a) => sh * 100 + (a + 1) * 10));
  const values = (level: number) => moneyFor(level).map((m) => m.value);
  /** Taps one coin again and again, the way a blind tapper does, until the tray answers. */
  const blind = (price: number, coin: number, places: number) => {
    const tray: number[] = [];
    for (;;) { tray.push(coin); const st = trayState(tray, price, places); if (st !== "open") return st; }
  };

  it("has two places more than the fewest pieces, and the largest tray fits two rows", () => {
    for (const level of levels) {
      let most = 0;
      for (const price of prices(level)) {
        const places = trayPlaces(price, values(level));
        expect(places).toBe(fewestPieces(price, values(level)) + 2);
        most = Math.max(most, places);
      }
      expect(most).toBeLessThanOrEqual(TRAY_COLUMNS[level] * 2);
      expect(most).toBeGreaterThan(TRAY_COLUMNS[level]); // the second row is really used
    }
    for (const s of seeds) for (const level of levels) expect(prices(level)).toContain(shopPrice(level, seeded(s)));
  });

  it("does not let blind tapping on the smallest coin pay", () => {
    for (const level of levels) {
      const coin = level === 2 ? 10 : 100;
      const paid = prices(level).filter((price) => blind(price, coin, trayPlaces(price, values(level))) === "paid");
      // On easy only 3 and 4 shekels can honestly be paid in single shekels; nothing else.
      expect(paid).toEqual(level === 0 ? [300, 400] : []);
      // Whatever single coin is tapped, most buyers are lost: three hearts never last eight buyers.
      for (const v of values(level)) {
        const lost = prices(level).filter((price) => blind(price, v, trayPlaces(price, values(level))) !== "paid").length;
        expect(lost / prices(level).length, level + ":" + v).toBeGreaterThan(0.6);
      }
    }
  });

  it("tells a full tray that is still short from one that paid too much", () => {
    expect(trayState([100, 100], 1600, 5)).toBe("open");
    expect(trayState([100, 100, 100, 100, 100], 1600, 5)).toBe("full");
    expect(trayState([1000, 500, 100], 1600, 5)).toBe("paid");
    expect(trayState([1000, 500, 200], 1600, 5)).toBe("over");
    expect(trayState([500, 500, 500, 100, 100], 1700, 5)).toBe("paid"); // the last place may still pay exactly
    // Paying with the fewest pieces always fits, with two places to spare.
    for (const level of levels)
      for (const price of prices(level)) {
        const tray: number[] = [];
        let rest = price;
        for (const v of [...values(level)].sort((a, b) => b - a)) while (rest >= v) { tray.push(v); rest -= v; }
        expect(trayState(tray, price, trayPlaces(price, values(level))), String(price)).toBe("paid");
      }
  });
});

describe("second round: confirm buttons of line-laser, place-value-factory and clock-time-rush", () => {
  it("keeps the button asleep for a second and until the answer changes", () => {
    const t0 = 50_000;
    expect(confirmBarred(null, "2,1", t0)).toBe(false);
    const bar = barConfirm("2,1", t0);
    expect(WRONG_HOLD_MS).toBeGreaterThanOrEqual(1000);
    // Three quick taps on the same wrong answer: the second and third do nothing.
    expect(confirmBarred(bar, "2,1", t0 + 150)).toBe(true);
    expect(confirmBarred(bar, "2,1", t0 + 400)).toBe(true);
    // The same wrong answer stays barred however long the child waits.
    expect(confirmBarred(bar, "2,1", t0 + 60_000)).toBe(true);
    // A changed answer wakes the button, but not inside the first second.
    expect(confirmBarred(bar, "3,1", t0 + 500)).toBe(true);
    expect(confirmBarred(bar, "3,1", t0 + WRONG_HOLD_MS)).toBe(false);
    // Changing the answer and changing it back is still the wrong answer.
    expect(confirmBarred(bar, "2,1", t0 + 5000)).toBe(true);
  });
});

describe("second round: angle-arm", () => {
  it("never asks the same angle size twice in a run, even with the two mistakes a run allows", () => {
    for (const level of levels)
      for (const s of seeds) {
        const deck = angleDeck(level, seeded(s));
        // Ten rounds and at most two misses before the third ends the game: twelve angles, dealt from the end.
        const dealt = Array.from({ length: 12 }, () => deck.pop()!.deg);
        expect(new Set(dealt).size).toBe(12);
        if (level === 0) expect(dealt.filter((d) => d === 90).length).toBeLessThanOrEqual(1);
      }
  });
});
