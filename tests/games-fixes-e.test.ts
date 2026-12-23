import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import type { GameApi, GameDef } from "../src/components/games/engine/types";
import { seeded } from "../src/lib/games/rng";
import {
  FALL_LANES, FALL_START, fallingPiece, freeLanes, LABEL_FONT, labelBox, LANE_GAP, laneSpeed, laneX, LENS_SPAN, lensCentre, MAP_H, MAP_VIEW, mapRounds, mapRun,
  mapStudySeconds, matchesShape, PLACES, placesFor, project, resolveTap, RULE_COLORS, SHAPE_COLORS, shapeKinds, shapeRounds, shapeRun, SHAPES,
  LENS_FONT, lensLabel, lensLabelWidth, RHOMBUS_POINTS, SHAPE_SWAY, shapeTilt, SWAY_ONLY, type ShapeKind,
} from "../src/lib/games/places";
import { FINALS, LETTERS, LOOK_ALIKE, dealtOrder, letterRound, wordRound, WORDS } from "../src/lib/games/hebrew";
import {
  chainRun, chainsFor, decoyWhy, FOOD_CHAINS, inWater, LAND_DECOYS, landAt, LANDS, lonlat, OCEAN_SPOTS, oceanAt, REGIONS, regionFact, unproject, WATER_DECOYS,
  WORLD_CLUES, WORLD_H, worldRounds, worldRun, isOcean, LAND_MARGIN, landNear, WORLD_W, worldTap,
} from "../src/lib/games/world";
import { afterSort, beltItems, binOf, SORT_SETS, sortRounds, sortSet, sortWhy } from "../src/lib/games/science";
import { BUBBLE_GAP_REM, bubbleX, ENGLISH_WORDS, englishRound, gateOf, GRAMMAR_SETS, grammarRounds, grammarSet, grammarWhy, grammarWords, LONG_WORD, wordsFor } from "../src/lib/games/language";
import { binForToy, RULES_BY_LEVEL, sameCard, SEQ_CHOICES, sequenceKey, sequenceRound, sequenceRun, sequenceShape, sortBins, theToy, toyName, toyRun } from "../src/lib/games/early";
import { BUS_SEATS, busFact, busRound, busRun, busSolutions, busWhy, leftOutText, rabbitsText, seatedRange } from "../src/lib/games/ten-bus";
import { brokenRules, CHAIN_HINT_SECONDS, CHAIN_MISS_HOLD_MS, chainTapHeld, clueHolds, codePrize, codeRound } from "../src/lib/games/word-logic";
import { memoryDeck, memoryLayout, memoryStars, PEEK_NOTE, peekMs, peekNoteMs } from "../src/lib/games/memory";

const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
const levels = [0, 1, 2];
const at = (name: string) => { const p = PLACES.find((x) => x.name === name)!; return project(p.lat, p.lon); };
const place = (name: string) => PLACES.find((x) => x.name === name)!;

describe("israel-map-quest fixes", () => {
  it("asks every place at most once in a run, and the easy run is the eight named cities", () => {
    for (const level of levels)
      for (const s of seeds) {
        const run = mapRun(level, seeded(s));
        expect(run).toHaveLength(mapRounds(level));
        expect(new Set(run.map((p) => p.name)).size).toBe(run.length);
        for (const p of run) expect(placesFor(level)).toContain(p);
        // Every place that is new at this level is asked.
        for (const p of placesFor(level).filter((x) => x.level === level).slice(0, mapRounds(level))) if (level < 2 || run.length >= 6) expect(run).toContain(p);
      }
    expect(placesFor(0)).toHaveLength(8);
    expect(mapRounds(0)).toBe(8);
    expect(mapStudySeconds(0)).toBe(0);
    expect(mapStudySeconds(1)).toBeGreaterThan(0);
    expect(mapStudySeconds(2)).toBe(0);
  });

  it("keeps the geography right", () => {
    const ys = PLACES.map((p) => project(p.lat, p.lon).y);
    expect(at("אילת").y).toBe(Math.max(...ys)); // the southernmost place
    expect(at("הר חרמון").y).toBe(Math.min(...ys)); // the northernmost
    expect(at("טבריה").x).toBeGreaterThan(at("חיפה").x); // the Kinneret is east of the coast
    expect(at("ירושלים").x).toBeGreaterThan(at("תל אביב–יפו").x);
    expect(at("ערד").x).toBeGreaterThan(at("באר שבע").x); // Arad is east of Beer Sheva
    expect(at("עין גדי").x).toBeGreaterThan(at("ערד").x); // Ein Gedi is on the Dead Sea shore
    expect(at("אשקלון").y).toBeGreaterThan(at("אשדוד").y); // Ashkelon is south of Ashdod
    expect(at("עכו").y).toBeLessThan(at("חיפה").y); // Acre is north of Haifa
    expect(new Set(PLACES.map((p) => p.name)).size).toBe(PLACES.length);
  });

  it("gives every dot a finger-sized target and never calls a tap between two neighbours a mistake", () => {
    // A phone draws the map at about 0.64–0.75 px per map unit; a 24px finger radius is 32–38 units.
    for (const radius of [32, 38]) {
      const margin = radius / 3;
      for (const level of levels) {
        const places = placesFor(level);
        for (const p of places) {
          const q = project(p.lat, p.lon);
          expect(resolveTap(places, q.x, q.y, radius, margin)).toEqual({ kind: "place", place: p });
          expect(resolveTap(places, q.x + 3, q.y - 3, radius, margin)).toEqual({ kind: "place", place: p });
        }
        // Halfway between any two close places the game asks instead of guessing.
        for (const a of places)
          for (const b of places) {
            if (a === b) continue;
            const pa = project(a.lat, a.lon), pb = project(b.lat, b.lon);
            if (Math.hypot(pa.x - pb.x, pa.y - pb.y) > radius * 2) continue;
            const t = resolveTap(places, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2, radius, margin);
            // (A third place that lies right between them is the only thing such a tap can clearly mean.)
            expect(t.kind).not.toBe("none");
            if (t.kind === "place") { expect(t.place).not.toBe(a); expect(t.place).not.toBe(b); }
            if (t.kind === "unclear") { expect(t.places).toContain(a); expect(t.places).toContain(b); }
          }
      }
    }
    const hard = placesFor(2);
    for (const [a, b] of [["חיפה", "עכו"], ["טבריה", "צפת"], ["אשדוד", "אשקלון"]]) {
      const t = resolveTap(hard, (at(a).x + at(b).x) / 2, (at(a).y + at(b).y) / 2, 32, 11);
      expect(t.kind === "unclear" && t.places.map((p) => p.name).sort()).toEqual([a, b].sort());
    }
    expect(resolveTap(hard, -60, 500, 34, 11)).toEqual({ kind: "none" }); // open sea
    // A clear tap is only ever given to the nearest dot.
    const rng = seeded(7);
    for (let i = 0; i < 2000; i++) {
      const x = rng() * 300, y = rng() * MAP_H;
      const t = resolveTap(hard, x, y, 34, 11);
      if (t.kind !== "place") continue;
      const d = (p: (typeof hard)[number]) => { const q = project(p.lat, p.lon); return Math.hypot(q.x - x, q.y - y); };
      expect(Math.min(...hard.map(d))).toBe(d(t.place));
    }
  });

  it("separates the closest pair by at least 44px in the magnifier", () => {
    const lensPx = 220; // the magnifier is at least this wide on a 320px phone
    let closest = Infinity;
    for (const a of PLACES) for (const b of PLACES) if (a !== b) closest = Math.min(closest, Math.hypot(at(a.name).x - at(b.name).x, at(a.name).y - at(b.name).y));
    expect(closest * (lensPx / LENS_SPAN)).toBeGreaterThanOrEqual(44);
    const c = lensCentre([place("חיפה"), place("עכו")]);
    for (const n of ["חיפה", "עכו"]) {
      expect(Math.abs(at(n).x - c.x)).toBeLessThan(LENS_SPAN / 2 - 12);
      expect(Math.abs(at(n).y - c.y)).toBeLessThan(LENS_SPAN / 2 - 12);
    }
    // Inside the magnifier a tap always picks the nearer of the two.
    const near = at("עכו");
    expect(resolveTap(placesFor(2), near.x + 4, near.y + 4, 11, 0)).toEqual({ kind: "place", place: place("עכו") });
  });

  it("writes the names inside the drawing without covering one another (easy map and the medium preview)", () => {
    for (const level of [0, 1]) {
      const boxes = placesFor(level).map((p) => ({ p, b: labelBox(p) }));
      for (const { b } of boxes) {
        expect(b.x1).toBeGreaterThanOrEqual(MAP_VIEW.x);
        expect(b.x2).toBeLessThanOrEqual(MAP_VIEW.x + MAP_VIEW.w);
        expect(b.y).toBeGreaterThan(LABEL_FONT / 2);
        expect(b.y).toBeLessThan(MAP_H - LABEL_FONT / 2);
      }
      for (const a of boxes)
        for (const c of boxes) {
          if (a === c) continue;
          const overlapX = a.b.x1 < c.b.x2 && c.b.x1 < a.b.x2;
          const overlapY = Math.abs(a.b.y - c.b.y) < LABEL_FONT;
          expect(overlapX && overlapY, a.p.name + " / " + c.p.name).toBe(false);
          // A name never lies on another place's dot.
          const dot = project(c.p.lat, c.p.lon);
          const onDot = dot.x > a.b.x1 - 8 && dot.x < a.b.x2 + 8 && Math.abs(dot.y - a.b.y) < LABEL_FONT / 2 + 8;
          expect(onDot, a.p.name + " on " + c.p.name).toBe(false);
        }
    }
    // With names on the map a tap on a name counts for its place.
    const easy = placesFor(0);
    for (const p of easy) {
      const b = labelBox(p);
      expect(resolveTap(easy, (b.x1 + b.x2) / 2, b.y, 32, 11, true)).toEqual({ kind: "place", place: p });
    }
  });
});

describe("shape-catch fixes", () => {
  it("deals different targets in a run, and the hard run mixes side rules with colour rules", () => {
    for (const level of levels)
      for (const s of seeds) {
        const run = shapeRun(level, seeded(s));
        expect(run).toHaveLength(shapeRounds(level));
        expect(new Set(run.map((t) => t.label)).size).toBe(run.length);
        for (const t of run) {
          expect(shapeKinds(level).some((k) => matchesShape(t, k, t.color))).toBe(true);
          if (t.color !== undefined) expect(RULE_COLORS).toContain(t.color);
        }
        if (level === 2) {
          expect(run[0].color).toBeUndefined();
          expect(run.filter((t) => t.color !== undefined).length).toBeGreaterThanOrEqual(3);
          expect(run.filter((t) => t.sides !== undefined && t.color === undefined).length).toBe(2);
        }
      }
    expect(matchesShape({ kind: "triangle", color: 1, label: "" }, "triangle", 1)).toBe(true);
    expect(matchesShape({ kind: "triangle", color: 1, label: "" }, "triangle", 2)).toBe(false);
    expect(matchesShape({ sides: 4, color: 2, label: "" }, "rhombus", 2)).toBe(true);
    expect(matchesShape({ sides: 4, color: 2, label: "" }, "pentagon", 2)).toBe(false);
    expect(SHAPE_COLORS).toHaveLength(6);
  });

  it("drops the wanted shape often enough, and near misses for a colour rule", () => {
    for (const level of levels) {
      const rng = seeded(level + 3);
      for (const t of shapeRun(level, rng)) {
        const drops = Array.from({ length: 600 }, () => fallingPiece(level, t, rng));
        for (const d of drops) { expect(shapeKinds(level)).toContain(d.kind); expect(d.color).toBeGreaterThanOrEqual(0); expect(d.color).toBeLessThan(6); }
        const yes = drops.filter((d) => matchesShape(t, d.kind, d.color)).length / drops.length;
        expect(yes).toBeGreaterThan(0.3);
        expect(yes).toBeLessThan(0.5);
        if (t.color !== undefined) {
          expect(drops.some((d) => matchesShape({ ...t, color: undefined }, d.kind) && d.color !== t.color)).toBe(true); // right shape, wrong colour
          expect(drops.some((d) => !matchesShape({ ...t, color: undefined }, d.kind) && d.color === t.color)).toBe(true); // right colour, wrong shape
        }
      }
    }
    expect(SHAPES.pentagon.sides).toBe(5);
  });

  it("never lets two falling shapes overlap: one lane each, a gap inside a lane", () => {
    for (const base of [9, 13, 18.8]) {
      const rng = seeded(Math.round(base));
      let items: { x: number; y: number; vy: number }[] = [];
      let clock = 0;
      for (let step = 0; step < 4000; step++) {
        const dt = 0.05;
        items = items.map((f) => ({ ...f, y: f.y + f.vy * dt })).filter((f) => f.y <= 108);
        clock += dt;
        if (clock >= 0.55 && items.length < 6) {
          clock = 0;
          const free = freeLanes(items);
          if (free.length) { const lane = free[Math.floor(rng() * free.length)]; items.push({ x: laneX(lane), y: FALL_START, vy: laneSpeed(lane, base) }); }
        }
        for (let i = 0; i < items.length; i++)
          for (let j = i + 1; j < items.length; j++) {
            const dx = Math.abs(items[i].x - items[j].x), dy = Math.abs(items[i].y - items[j].y);
            // Different lanes are a quarter of the field apart; in one lane the gap never closes.
            expect(dx < 0.5 ? dy >= LANE_GAP - 0.001 : dx >= 100 / FALL_LANES - 0.001).toBe(true);
          }
      }
      expect(items.length).toBeGreaterThan(2);
    }
    expect(freeLanes([])).toEqual([0, 1, 2, 3]);
    expect(freeLanes([{ x: laneX(2), y: FALL_START + 5 }])).toEqual([0, 1, 3]);
    expect(freeLanes([{ x: laneX(2), y: FALL_START + LANE_GAP + 1 }])).toEqual([0, 1, 2, 3]);
  });
});

describe("hebrew-letter-rain fixes", () => {
  it("does not ask for a letter twice in a run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s);
        const used: string[] = [];
        const rounds = level === 0 ? 22 : 5;
        for (let i = 0; i < rounds; i++) {
          const r = letterRound(level, rng, used);
          expect(used).not.toContain(r.target);
          expect(r.pool).not.toContain(r.target);
          used.push(r.target);
        }
        // Medium never returns to the look-alike pair, hard never to the same final letter family.
        if (level === 1) expect(new Set(used.map((l) => LOOK_ALIKE.findIndex((p) => p.includes(l)))).size).toBe(5);
        if (level === 2) expect(new Set(used.map((l) => FINALS.findIndex((f) => f.letter === l || f.plain === l))).size).toBe(5);
      }
    expect(letterRound(0, seeded(1), "א").target).not.toBe("א"); // a single previous letter still works
  });
});

describe("world-continents-quest fixes", () => {
  it("asks nothing twice in a run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const run = worldRun(level, seeded(s));
        expect(run).toHaveLength(worldRounds(level));
        expect(new Set(run.map((q) => q.prompt)).size).toBe(run.length);
        const targets = run.map((q) => q.target);
        if (level === 0) expect([...targets].sort()).toEqual(REGIONS.filter((r) => !r.ocean).map((r) => r.id).sort());
        if (level === 1) { expect(new Set(targets).size).toBe(10); for (const o of REGIONS.filter((r) => r.ocean)) expect(targets).toContain(o.id); }
        if (level === 2) for (const t of targets) { expect(targets.filter((x) => x === t).length).toBeLessThanOrEqual(2); expect(WORLD_CLUES.some(([c, id]) => id === t && run.some((q) => q.prompt === c))).toBe(true); }
      }
    for (const r of REGIONS) expect(regionFact(r.id)).toMatch(/[א-ת]/);
    expect(new Set(WORLD_CLUES.map(([c]) => c)).size).toBe(WORLD_CLUES.length);
  });

  it("draws a tall map from pole to pole and reads a tap back into longitude and latitude", () => {
    expect(WORLD_H / 360).toBeGreaterThan(0.8); // the old map was 160 / 360
    for (const rings of Object.values(LANDS)) for (const ring of rings) for (const [lo, la] of ring) { const p = lonlat(lo, la); expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(WORLD_H); }
    const p = lonlat(35, 31.5), back = unproject(p.x, p.y);
    expect(back.lon).toBeCloseTo(35);
    expect(back.lat).toBeCloseTo(31.5);
    expect(lonlat(0, -80).y).toBeGreaterThan(lonlat(0, 60).y);
  });

  it("knows which ocean open water belongs to", () => {
    const cases: [number, number, string | null][] = [
      [-155, 20, "pacific"], [160, 0, "pacific"], [-120, -50, "pacific"], [170, -55, "pacific"], [-86, 9, "pacific"], [115, 12, "pacific"], [155, -15, "pacific"], [160, -40, "pacific"],
      [-30, 30, "atlantic"], [-90, 25, "atlantic"], [0, -50, "atlantic"], [15, -40, "atlantic"], [-78, 11, "atlantic"], [-30, -30, "atlantic"],
      [80, -20, "indian"], [90, -50, "indian"], [90, 15, "indian"], [65, 15, "indian"], [25, -40, "indian"], [130, -36, "indian"],
      [0, 80, "arctic"], [150, 78, "arctic"], [-150, 75, "arctic"],
      [15, 35, null], // the Mediterranean is a sea, not an ocean
    ];
    for (const [lon, lat, id] of cases) expect(oceanAt(lon, lat), lon + "," + lat).toBe(id);
    // Every wave button sits in the water of its own ocean.
    for (const [id, spots] of Object.entries(OCEAN_SPOTS)) for (const [lo, la] of spots) { expect(oceanAt(lo, la)).toBe(id); expect(landAt(lo, la)).toBeNull(); }
  });

  it("puts well-known places on the right continent", () => {
    const cases: [number, number, string][] = [
      [2, 48, "europe"], [31, 29, "africa"], [116, 40, "asia"], [78, 22, "asia"], [-88, 42, "namerica"], [-48, -16, "samerica"], [134, -24, "australia"], [0, -85, "antarctica"], [22, -3, "africa"], [-100, 60, "namerica"],
    ];
    for (const [lon, lat, id] of cases) expect(landAt(lon, lat), lon + "," + lat).toBe(id);
  });
});

describe("science-sorting-belt fixes", () => {
  it("sorts into three bins with the same number of items in each, and twelve different items per game", () => {
    for (const [level, set] of SORT_SETS.entries()) {
      expect(set.bins).toHaveLength(3);
      expect(new Set(set.items.map(([w]) => w)).size).toBe(set.items.length);
      for (const bin of [0, 1, 2]) expect(set.items.filter((i) => i[1] === bin).length).toBeGreaterThanOrEqual(8);
      for (const s of seeds) {
        const items = beltItems(level, seeded(s));
        expect(items).toHaveLength(sortRounds);
        expect(new Set(items.map(([w]) => w)).size).toBe(sortRounds);
        for (const bin of [0, 1, 2]) expect(items.filter((i) => i[1] === bin)).toHaveLength(sortRounds / 3);
      }
    }
  });

  it("classifies the surprising animals correctly and explains a mistake", () => {
    const mammals = ["עטלף", "לווייתן", "דולפין", "כלב ים", "ברווזן", "קיפוד"], birds = ["פינגווין", "יען", "תרנגולת", "ברבור"], fish = ["כריש", "סוסון ים", "צלופח", "דג מעופף"];
    for (const w of mammals) expect(binOf(2, w), w).toBe(0);
    for (const w of birds) expect(binOf(2, w), w).toBe(1);
    for (const w of fish) expect(binOf(2, w), w).toBe(2);
    expect(sortSet(0).bins).toEqual(["בעל חיים", "צמח", "דומם"]);
    for (const w of ["פרח", "עץ", "קקטוס"]) expect(binOf(0, w)).toBe(1);
    for (const w of ["אבן", "ענן", "שעון"]) expect(binOf(0, w)).toBe(2);
    for (const w of ["נמלה", "דג", "צפרדע"]) expect(binOf(0, w)).toBe(0);
    expect(sortWhy(sortSet(0), ["פרח", 1])).toBe("הסל הנכון של פרח: צמח.");
    for (const set of SORT_SETS) for (const item of set.items) { const why = sortWhy(set, item); expect(why).toContain(set.bins[item[1]].replace("בעל חיים", "חיים")); expect(why.length).toBeLessThanOrEqual(70); }
  });

  it("does not let a wrongly sorted item count: it returns to the belt", () => {
    const queue = ["a", "b", "c", "d", "e"];
    expect(afterSort(queue, true)).toEqual(["b", "c", "d", "e"]);
    expect(afterSort(queue, false)).toEqual(["b", "c", "d", "a", "e"]);
    expect(afterSort(["a", "b"], false)).toEqual(["b", "a"]);
    expect(afterSort(["a"], false)).toEqual(["a"]);
    expect(afterSort(["a"], true)).toEqual([]);
    // Only right answers empty the belt, however many mistakes are made on the way.
    let q = beltItems(1, seeded(4)), right = 0, turns = 0;
    while (q.length && turns < 200) { const ok = turns % 3 !== 0; if (ok) right++; q = afterSort(q, ok); turns++; }
    expect(right).toBe(sortRounds);
    expect(turns).toBeGreaterThan(sortRounds);
  });
});

describe("hebrew-plural-sort fixes", () => {
  it("has enough words for a game without repeats and knows the added genders", () => {
    for (const [level, set] of GRAMMAR_SETS.entries()) {
      for (const gate of [0, 1]) expect(set.items.filter((i) => i.gate === gate).length).toBeGreaterThanOrEqual(12);
      for (const s of seeds) {
        const words = grammarWords(level, seeded(s));
        expect(words).toHaveLength(grammarRounds);
        expect(new Set(words.map((w) => w.word)).size).toBe(grammarRounds);
      }
      for (const w of set.items) { const why = grammarWhy(set, w); expect(why).toContain(w.word); expect(why).toContain(set.gates[w.gate]); expect(why.length).toBeLessThanOrEqual(70); }
    }
    for (const w of ["תה", "אריה", "משקה", "מבנה", "לילה"]) expect(gateOf(2, w), w).toBe(0); // masculine although they end like feminine words
    for (const w of ["יד", "אש", "דרך", "נעל", "עיר"]) expect(gateOf(2, w), w).toBe(1); // feminine without a feminine ending
    expect(grammarWhy(grammarSet(2), grammarSet(2).items.find((i) => i.word === "לילה")!)).toBe("אומרים לילה טוב, לכן לילה זכר.");
    expect(grammarWhy(grammarSet(0), { word: "ילדים", gate: 1, tip: "מדברים על יותר מאחד" })).toBe("ילדים: רבים. מדברים על יותר מאחד.");
  });
});

describe("what-comes-next fixes", () => {
  it("holds at least twenty different puzzles at every level", () => {
    for (const level of levels) {
      const keys = new Set<string>(), shapes = new Set<string>();
      for (let s = 1; s <= 900; s++) { const q = sequenceRound(level, seeded(s)); keys.add(sequenceKey(q)); shapes.add(sequenceShape(q)); }
      expect(keys.size).toBeGreaterThanOrEqual(20);
      // Not only the picture changes: there are at least twelve puzzles with different numbers, sizes or turns.
      expect(shapes.size).toBeGreaterThanOrEqual(12);
    }
  });

  it("deals a run without a repeated puzzle and without the same rule twice in a row", () => {
    for (const level of levels)
      for (const s of seeds) {
        const run = sequenceRun(level, seeded(s), 14);
        expect(run).toHaveLength(14);
        expect(new Set(run.map(sequenceKey)).size).toBe(14);
        // The ten puzzles of a clean game also differ in more than the picture.
        expect(new Set(run.slice(0, 10).map(sequenceShape)).size).toBe(10);
        for (let i = 1; i < run.length; i++) expect(run[i].rule).not.toBe(run[i - 1].rule);
        for (const q of run) expect(RULES_BY_LEVEL[level]).toContain(q.rule);
      }
  });

  it("offers four different cards, one right, and the last shown card is not always among them", () => {
    for (const level of levels) {
      let withLast = 0, total = 0;
      for (let s = 1; s <= 300; s++) {
        const q = sequenceRound(level, seeded(s));
        expect(q.choices).toHaveLength(SEQ_CHOICES);
        expect(q.choices.filter((c) => sameCard(c, q.answer))).toHaveLength(1);
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) expect(sameCard(q.choices[i], q.choices[j])).toBe(false);
        for (const c of q.choices) { expect(c.count).toBeGreaterThan(0); expect(c.count).toBeLessThanOrEqual(9); expect(c.size).toBeGreaterThanOrEqual(0); expect(c.size).toBeLessThanOrEqual(3); }
        total++;
        if (q.choices.some((c) => sameCard(c, q.cards[2]))) withLast++;
      }
      expect(withLast / total).toBeLessThan(0.9);
    }
  });
});

describe("hebrew-word-builder fixes", () => {
  it("never deals the letters in order, nor simply backwards when another order exists", () => {
    for (const level of levels)
      for (let s = 1; s <= 300; s++) {
        const r = wordRound(level, seeded(s));
        const letters = [...r.word];
        const order = dealtOrder(r);
        expect(order).not.toBe(r.word);
        if (letters.length >= 3) expect(order).not.toBe(letters.slice().reverse().join(""));
        expect([...order].sort()).toEqual(letters.slice().sort());
        const extra = r.tiles.filter((t) => !letters.includes(t));
        expect(extra).toHaveLength(level === 0 ? (letters.length === 2 ? 1 : 0) : 2);
        // An extra letter is never the regular twin of a final letter of the word.
        for (const f of FINALS) if (letters.includes(f.letter)) expect(extra).not.toContain(f.plain);
        for (const t of extra) expect(LETTERS.map((l) => l.letter)).toContain(t);
      }
    expect(dealtOrder({ word: "סוס", tiles: ["ס", "ס", "ו"] })).toBe("ססו");
  });

  it("gives easy words a clue of at most three words, and a run of six different words", () => {
    for (const w of WORDS.filter((x) => x.level === 0)) expect(w.clue.split(" ").length, w.word).toBeLessThanOrEqual(3);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s), used: string[] = [];
        for (let i = 0; i < 6; i++) { const r = wordRound(level, rng, used); expect(used).not.toContain(r.word); used.push(r.word); }
      }
  });
});

describe("english-picture-words fixes", () => {
  it("has twelve easy words and does not repeat a word until the pool is used up", () => {
    expect(wordsFor(0).length).toBeGreaterThanOrEqual(12);
    for (const level of levels)
      for (const s of seeds) {
        const rng = seeded(s), used: string[] = [];
        for (let i = 0; i < 12; i++) {
          const r = englishRound(level, rng, used);
          expect(used).not.toContain(r.en);
          expect(new Set(r.options).size).toBe(r.options.length);
          expect(r.options).toContain(r.en);
          used.push(r.en);
        }
        // With every word used the next one is still never the word just shown.
        if (level === 0) expect(englishRound(0, rng, used).en).not.toBe(used[used.length - 1]);
      }
    expect(new Set(ENGLISH_WORDS.map((w) => w.en)).size).toBe(ENGLISH_WORDS.length);
  });
});

describe("food-chain-builder fixes", () => {
  const plants = ["plant", "seed", "flower", "algae"];
  it("has at least twelve different chains per level and a run never repeats one", () => {
    for (const level of levels) {
      const chains = chainsFor(level);
      expect(chains.length).toBeGreaterThanOrEqual(12);
      expect(new Set(chains.map((c) => c.links.map(([n]) => n).join(">"))).size).toBe(chains.length);
      for (const c of chains) {
        expect(c.links).toHaveLength(level + 3);
        expect(plants).toContain(c.links[0][1]);
        for (const [, kind] of c.links.slice(1)) expect(plants).not.toContain(kind);
        expect(new Set(c.links.map(([n]) => n)).size).toBe(c.links.length);
      }
      for (const s of seeds) {
        const run = chainRun(level, seeded(s), 12);
        expect(run).toHaveLength(12);
        expect(new Set(run.map((r) => r.links.map(([n]) => n).join(">"))).size).toBe(12);
      }
    }
    expect(FOOD_CHAINS.length).toBeGreaterThanOrEqual(36);
  });

  it("adds one creature from the other habitat from the medium level on", () => {
    for (const level of levels)
      for (const s of seeds)
        for (const r of chainRun(level, seeded(s), 12)) {
          const n = r.links.length;
          if (level === 0) { expect(r.decoy).toBeUndefined(); expect([...r.cards].sort()).toEqual(r.links.map((_, i) => i)); continue; }
          expect(r.decoy).toBeDefined();
          expect([...r.cards].sort()).toEqual(Array.from({ length: n + 1 }, (_, i) => i));
          expect(r.links.map(([name]) => name)).not.toContain(r.decoy![0]);
          expect(inWater(r.links) ? LAND_DECOYS : WATER_DECOYS).toContainEqual(r.decoy);
          expect(decoyWhy(r)).toContain(r.decoy![0]);
          expect(decoyWhy(r)).toContain(inWater(r.links) ? "במים" : "ביבשה");
          expect(r.cards.every((v, i) => v === i)).toBe(false);
        }
    // No decoy shares a name with a creature of the chains it is added to.
    const landNames = FOOD_CHAINS.filter((c) => !inWater(c.links)).flatMap((c) => c.links.map(([n]) => n));
    const waterNames = FOOD_CHAINS.filter((c) => inWater(c.links)).flatMap((c) => c.links.map(([n]) => n));
    for (const [n] of WATER_DECOYS) expect(landNames).not.toContain(n);
    for (const [n] of LAND_DECOYS) expect(waterNames).not.toContain(n);
  });
});

describe("ten-bus fixes", () => {
  it("deals four different groups at the hard level", () => {
    for (let s = 1; s <= 400; s++) {
      const r = busRound(2, seeded(s));
      expect(r.groups).toHaveLength(4);
      expect(new Set(r.groups).size).toBe(4);
      expect(busSolutions(r).length).toBeGreaterThan(0);
      for (const g of r.groups) { expect(g).toBeGreaterThan(0); expect(r.seated + g).not.toBe(BUS_SEATS); }
    }
  });

  it("does not bring the same bus twice before every bus of the level came", () => {
    for (const level of levels)
      for (const s of seeds) {
        const [lo, hi] = seatedRange(level), kinds = hi - lo + 1;
        const run = busRun(level, seeded(s), 12);
        expect(run).toHaveLength(12);
        const seated = run.map((r) => r.seated);
        expect(new Set(seated.slice(0, kinds)).size).toBe(Math.min(kinds, 12));
        for (let i = 1; i < seated.length; i++) expect(seated[i]).not.toBe(seated[i - 1]);
        for (const r of run) { expect(r.seated).toBeGreaterThanOrEqual(lo); expect(r.seated).toBeLessThanOrEqual(hi); expect(busSolutions(r).length).toBeGreaterThan(0); }
      }
    expect(busFact(6, [4])).toBe("6 ועוד 4 הם 10");
    expect(busFact(3, [2, 5])).toBe("3 ועוד 2 ועוד 5 הם 10");
  });
});

describe("logic-code and word-chain fixes", () => {
  it("lets two wrong orders pass, then every further one costs ten points", () => {
    expect(codePrize(3, 0)).toBe(60);
    expect(codePrize(3, 2)).toBe(60);
    expect(codePrize(3, 3)).toBe(50);
    expect(codePrize(3, 5)).toBe(30);
    expect(codePrize(3, 40)).toBe(10);
    expect(codePrize(5, 0)).toBe(80);
  });

  it("names a rule that the tried order breaks", () => {
    for (const level of levels)
      for (const s of seeds.slice(0, 20)) {
        const r = codeRound(level, seeded(s));
        expect(brokenRules(r.clues, r.secret, r.tokens.length)).toBe("");
        const wrong = [...r.secret].reverse();
        const failing = r.clues.filter((c) => !clueHolds(c, wrong));
        const text = brokenRules(r.clues, wrong, r.tokens.length);
        if (failing.length === 0) { expect(text).toBe(""); continue; }
        expect(text).toMatch(failing.length === 1 ? /^כלל אחד לא מתקיים: ה/ : /כללים לא מתקיימים\. למשל: ה/);
        expect(text.length).toBeLessThanOrEqual(75);
      }
    expect(CHAIN_HINT_SECONDS).toBeGreaterThanOrEqual(4);
  });
});

describe("garden-memory-pairs and color-size-sort fixes", () => {
  it("plays four pairs on easy with a shorter look, and three stars need a good memory", () => {
    expect(memoryLayout(0)).toEqual({ pairs: 4, cols: 2 });
    expect(memoryDeck(0, seeded(2))).toHaveLength(8);
    expect(peekMs(0)).toBeLessThan(1600);
    expect(memoryStars(0, 4)).toBe(3);
    expect(memoryStars(1, 4)).toBe(3);
    expect(memoryStars(2, 4)).toBe(2); // two mistakes on the easy board are no longer three stars
    expect(memoryStars(3, 4)).toBe(2);
    expect(memoryStars(4, 4)).toBe(1);
    expect(memoryStars(5, 8)).toBe(3);
    expect(memoryStars(6, 8)).toBe(2);
    expect(memoryStars(12, 8)).toBe(1);
    for (const level of levels) expect(memoryLayout(level).pairs * 2 % memoryLayout(level).cols).toBe(0); // full rows
  });

  it("names a toy in correct Hebrew", () => {
    expect(theToy({ kind: "ball", color: "blue", big: true })).toBe("הכדור הכחול הגדול");
    expect(theToy({ kind: "star", color: "red", big: false })).toBe("הכוכב האדום הקטן");
  });
});

describe("group E games", () => {
  const slugs = [
    "color-size-sort", "what-comes-next", "hebrew-letter-rain", "hebrew-word-builder", "english-picture-words", "hebrew-plural-sort", "garden-memory-pairs",
    "israel-map-quest", "shape-catch", "science-sorting-belt", "ten-bus", "logic-code", "word-chain", "food-chain-builder", "world-continents-quest",
  ];
  it("draw their first screen at every level without an error", async () => {
    for (const slug of slugs) {
      const def = (await import("../src/components/games/games/" + slug + ".tsx")).default as GameDef;
      expect(def.slug).toBe(slug);
      expect(def.levels.length).toBeGreaterThanOrEqual(3);
      for (let level = 0; level < def.levels.length; level++) {
        expect(def.rounds(level)).toBeGreaterThan(0);
        const api: GameApi = { level, round: 0, rounds: def.rounds(level), paused: false, reducedMotion: false, hit() {}, miss() {}, roundDone() {}, end() {}, announce() {}, sfx() {} };
        // Several fresh boards per level: the first screen is dealt at random.
        for (let i = 0; i < 6; i++) expect(renderToString(createElement(def.Play, { api })).length, slug + " level " + level).toBeGreaterThan(200);
      }
    }
  }, 60000);
});

describe("second round: shape-catch", () => {
  it("draws a rhombus that cannot pass for a square: 60 and 120 degree corners, much taller than wide", () => {
    const [top, right, bottom, left] = RHOMBUS_POINTS;
    const side = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const sides = [side(top, right), side(right, bottom), side(bottom, left), side(left, top)];
    for (const len of sides) expect(len).toBeCloseTo(sides[0], 1); // four equal sides: a real rhombus
    const sharp = (2 * Math.atan((right[0] - left[0]) / (bottom[1] - top[1])) * 180) / Math.PI;
    expect(sharp).toBeGreaterThan(57);
    expect(sharp).toBeLessThan(63);
    expect((bottom[1] - top[1]) / (right[0] - left[0])).toBeGreaterThan(1.6);
    for (const [x, y] of RHOMBUS_POINTS) { expect(x).toBeGreaterThanOrEqual(2); expect(x).toBeLessThanOrEqual(62); expect(y).toBeGreaterThanOrEqual(2); expect(y).toBeLessThanOrEqual(62); }
  });

  it("only sways the shapes that are known by how they stand, so a square never stands on a corner", () => {
    expect(SWAY_ONLY).toEqual(expect.arrayContaining(["square", "rhombus", "rectangle"]));
    expect(SHAPE_SWAY).toBeLessThanOrEqual(8);
    for (const kind of SWAY_ONLY)
      for (const spin of [1, -1])
        for (let age = 0; age <= 12; age += 0.05) expect(Math.abs(shapeTilt(kind, age, spin))).toBeLessThanOrEqual(SHAPE_SWAY);
    // The other shapes still spin all the way round.
    for (const kind of ["triangle", "pentagon", "hexagon", "circle", "oval"] as ShapeKind[]) expect(Math.abs(shapeTilt(kind, 5, 1))).toBeGreaterThan(90);
    expect(shapeTilt("triangle", 2, -1)).toBe(-shapeTilt("triangle", 2, 1));
  });
});

describe("second round: world-continents-quest taps", () => {
  const xy = (lon: number, lat: number) => lonlat(lon, lat);
  const tap = (lon: number, lat: number, level: number, oceanAsked: boolean) => { const p = xy(lon, lat); return worldTap(p.x, p.y, level, oceanAsked); };

  it("never credits water to a continent while an ocean is asked", () => {
    // The two taps of the re-test: the sea east of Australia, and the sea just north of the Antarctic ice.
    expect(tap(165, -30, 1, true)).toBe("pacific");
    expect(tap(160, -27, 1, true)).toBe("pacific");
    expect(tap(0, -64, 1, true)).toBe("atlantic");
    expect(tap(100, -62, 2, true)).toBe("indian");
    // Every point of water on the map, however close to a coast: an ocean or nothing, never a continent.
    for (let x = 1; x < WORLD_W; x += 3)
      for (let y = 1; y < WORLD_H; y += 3) {
        const { lon, lat } = unproject(x, y);
        const got = worldTap(x, y, 1, true);
        if (landAt(lon, lat)) expect(got).toBe(landAt(lon, lat));
        else expect(got === null || isOcean(got), x + "," + y + " " + got).toBe(true);
      }
    expect(isOcean("pacific")).toBe(true);
    expect(isOcean("asia")).toBe(false);
  });

  it("gives a continent only its drawn land and a finger's margin", () => {
    expect(LAND_MARGIN).toBeLessThanOrEqual(8);
    // Australia's target used to reach the right edge of the map; Antarctica's covered all water south of 60 degrees.
    expect(tap(165, -30, 0, false)).toBeNull();
    expect(tap(178, -27, 1, false)).toBe("pacific");
    expect(tap(0, -62, 0, false)).toBeNull();
    expect(tap(0, -62, 1, false)).toBe("atlantic");
    expect(tap(-120, -62, 1, false)).toBe("pacific");
    // On the land, and just off the coast while a continent is asked, the continent is still hit.
    expect(tap(134, -25, 0, false)).toBe("australia");
    expect(tap(155, -28, 0, false)).toBe("australia"); // two degrees off the east coast
    expect(tap(0, -80, 1, false)).toBe("antarctica");
    expect(tap(40, -68, 1, false)).toBe("antarctica"); // just north of the ice edge
    expect(tap(20, 5, 2, false)).toBe("africa");
    for (let x = 1; x < WORLD_W; x += 4)
      for (let y = 1; y < WORLD_H; y += 4) {
        const { lon, lat } = unproject(x, y);
        const near = landNear(x, y);
        if (landAt(lon, lat)) expect(near).toBe(landAt(lon, lat));
        // Whatever is credited to a continent is on it or within the margin: check with a wider search that finds the same land.
        if (near) expect(landNear(x, y, LAND_MARGIN + 0.001)).toBe(near);
        // Far from every coast nothing is credited.
        if (!landNear(x, y, LAND_MARGIN * 3)) expect(worldTap(x, y, 0, false)).toBeNull();
      }
    // The wave buttons stay clear of every continent's margin.
    for (const spots of Object.values(OCEAN_SPOTS)) for (const [lo, la] of spots) { const p = xy(lo, la); expect(landNear(p.x, p.y)).toBeNull(); }
  });
});

describe("second round: israel-map-quest", () => {
  it("leaves room above the northern places for the banner", () => {
    expect(MAP_VIEW.y).toBeLessThanOrEqual(-40);
    expect(MAP_VIEW.h).toBe(MAP_H - MAP_VIEW.y);
    // Mount Hermon is the highest dot: at least a tenth of the drawing lies above its name.
    const hermon = at("הר חרמון");
    expect((hermon.y - LABEL_FONT - MAP_VIEW.y) / MAP_VIEW.h).toBeGreaterThan(0.06);
  });

  it("writes whole names in the magnifier, whichever two places are close", () => {
    const half = LENS_SPAN / 2;
    let seen = 0;
    for (const level of levels) {
      const list = placesFor(level);
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const a = at(list[i].name), b = at(list[j].name);
          if (Math.hypot(a.x - b.x, a.y - b.y) > 80) continue; // too far apart to open the magnifier together
          const c = lensCentre([list[i], list[j]]);
          const boxes: { x1: number; x2: number; y: number }[] = [];
          for (const p of list) {
            const l = lensLabel(p, c), w = lensLabelWidth(p), dot = at(p.name);
            const inside = Math.abs(dot.x - c.x) < half - 12 && Math.abs(dot.y - c.y) < half - 12;
            if (p === list[i] || p === list[j]) expect(l, p.name).not.toBeNull();
            if (!l) { expect(inside, p.name).toBe(false); continue; }
            const x1 = l.anchor === "end" ? l.x - w : l.anchor === "start" ? l.x : l.x - w / 2;
            expect(x1, p.name).toBeGreaterThanOrEqual(c.x - half);
            expect(x1 + w, p.name).toBeLessThanOrEqual(c.x + half);
            expect(l.y - LENS_FONT / 2).toBeGreaterThanOrEqual(c.y - half);
            expect(l.y + LENS_FONT / 2).toBeLessThanOrEqual(c.y + half);
            if (p === list[i] || p === list[j]) boxes.push({ x1, x2: x1 + w, y: l.y });
          }
          // The two names of the pair do not lie on each other.
          expect(Math.abs(boxes[0].y - boxes[1].y) >= LENS_FONT || boxes[0].x2 <= boxes[1].x1 || boxes[1].x2 <= boxes[0].x1, list[i].name + "/" + list[j].name).toBe(true);
          seen++;
        }
    }
    expect(seen).toBeGreaterThan(5);
    // The case of the re-test: "תל אביב–יפו" was cut to "תל א".
    const c = lensCentre([place("תל אביב–יפו"), place("נתניה")]);
    const l = lensLabel(place("תל אביב–יפו"), c)!, w = lensLabelWidth(place("תל אביב–יפו"));
    expect(l.anchor).toBe("middle");
    expect(l.x - w / 2).toBeGreaterThanOrEqual(c.x - half);
    expect(w).toBeLessThan(LENS_SPAN - 6);
  });
});

describe("second round: english-picture-words, color-size-sort, garden-memory-pairs, ten-bus, word-chain", () => {
  it("keeps every bubble in its own lane, inside the sea", () => {
    for (const lanes of [3, 4]) {
      const xs = Array.from({ length: lanes }, (_, i) => bubbleX(i, lanes));
      const lane = 100 / lanes;
      // A bubble is one lane wide less a gap: its edges stay inside the field and a gap apart from the next one.
      expect(xs[0] - lane / 2).toBeCloseTo(0);
      expect(xs[lanes - 1] + lane / 2).toBeCloseTo(100);
      for (let i = 1; i < lanes; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(lane);
    }
    expect(BUBBLE_GAP_REM).toBeGreaterThan(0);
    for (const level of levels) for (const s of seeds.slice(0, 20)) expect(englishRound(level, seeded(s)).options.length).toBeLessThanOrEqual(4);
    // No word is longer than the length the smaller type was sized for.
    for (const w of ENGLISH_WORDS) for (const word of [w.en, ...w.alike]) expect(word.length).toBeLessThanOrEqual(LONG_WORD);
  });

  it("slides every toy down once: no toy twice in a run", () => {
    for (const level of levels)
      for (const s of seeds) {
        const run = toyRun(level, seeded(s));
        expect(run).toHaveLength(level === 1 ? 32 : 16);
        expect(new Set(run.map(toyName)).size).toBe(run.length);
        // Twelve rounds and at most two mistakes: fourteen toys, all different, and every basket is used.
        const dealt = run.slice(0, 14);
        expect(new Set(dealt.map(toyName)).size).toBe(14);
        expect(new Set(dealt.map((t) => binForToy(level, t))).size).toBe(sortBins(level).length);
        for (const t of run) expect(binForToy(level, t)).toBeGreaterThanOrEqual(0);
      }
    expect(toyRun(0, seeded(1)).map(toyName)).not.toEqual(toyRun(0, seeded(2)).map(toyName));
  });

  it("tells the child that the clock already runs while the cards are shown", () => {
    expect(PEEK_NOTE).toContain("השעון");
    expect(PEEK_NOTE.length).toBeLessThanOrEqual(30);
    for (const level of levels) { expect(peekNoteMs(level)).toBeGreaterThanOrEqual(peekMs(level)); expect(peekNoteMs(level)).toBeGreaterThanOrEqual(3000); }
  });

  it("counts seats and rabbits in correct Hebrew, one or many", () => {
    expect(busWhy("under", 1)).toBe("לא מספיק: נשאר מושב ריק אחד. נסו שוב.");
    expect(busWhy("under", 3)).toBe("לא מספיק: נשארו 3 מושבים ריקים. נסו שוב.");
    expect(busWhy("over", 1)).toBe("יותר מדי: ארנב אחד נשאר בחוץ. נסו שוב.");
    expect(busWhy("over", 4)).toBe("יותר מדי: 4 ארנבים נשארו בחוץ. נסו שוב.");
    expect(rabbitsText(1)).toBe("ארנב אחד");
    expect(rabbitsText(6)).toBe("6 ארנבים");
    expect(leftOutText(1)).toBe("אחד לא נכנס!");
    expect(leftOutText(2)).toBe("2 לא נכנסו!");
    for (let n = 1; n <= 9; n++)
      for (const text of [busWhy("under", n), busWhy("over", n), rabbitsText(n), leftOutText(n)]) {
        expect(text).not.toMatch(/(^|[^0-9])1 (מושבים|ארנבים|לא נכנסו)/);
        expect(text.length).toBeLessThanOrEqual(70);
      }
  });

  it("does not read a second tap right after a wrong word", () => {
    expect(CHAIN_MISS_HOLD_MS).toBeGreaterThanOrEqual(600);
    expect(chainTapHeld(1000, 900)).toBe(true); // the second half of a double tap
    expect(chainTapHeld(1000 + CHAIN_MISS_HOLD_MS, 1000)).toBe(false);
    expect(chainTapHeld(5000, -Infinity)).toBe(false); // before any mistake
  });
});
