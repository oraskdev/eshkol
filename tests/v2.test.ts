import { expect, it } from "vitest";
import { puzzleIndex } from "../src/lib/learning/puzzle-index";
import { board, startPuzzle } from "../src/lib/learning/puzzle-engine";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { findResource } from "../src/lib/learning/catalog";
it.each(puzzleIndex.map(([slug]) => [slug]))(
  "has a reachable win via legal options for %s",
  (key) => {
    const queue = [startPuzzle(key)],
      seen = new Set<string>();
    let win = false;
    for (let i = 0; i < queue.length; i++) {
      const s = queue[i],
        id = s.join();
      if (seen.has(id)) continue;
      seen.add(id);
      const b = board(key, s);
      if (b.won) {
        win = true;
        break;
      }
      expect(new Set(b.turns.map((m) => m.label)).size).toBe(b.turns.length);
      queue.push(...b.turns.map((m) => m.next));
      expect(seen.size).toBeLessThan(5000);
    }
    expect(win).toBe(true);
  },
);
it("pairs distinct public worksheet previews with original, complete private answer keys", () => {
  expect(new Set(worksheets.map((w) => w.preview)).size).toBe(
    worksheets.length,
  );
  for (const w of worksheets) {
    expect(findResource(w.topic)).toBeTruthy();
    const rows = answers[w.slug as keyof typeof answers];
    if (w.stages) {
      expect(w.stages.map(s => s.level)).toEqual(["בסיס", "ביניים", "יישום", "העמקה"]);
      expect(rows.map(r => r.prompt)).toEqual(w.stages.map(s => s.prompt));
    } else expect(rows).toHaveLength(3);
    expect(rows[0].prompt).toBe(w.preview);
    expect(rows.every((r) => r.answer && r.why)).toBe(true);
  }
});
import {
  instruments,
  evaluateTool,
  findTool,
} from "../src/lib/learning/tool-catalog";
it.each(instruments.map((t) => [t.slug]))(
  "executes the documented example and rejects malformed data for %s",
  (slug) => {
    const t = findTool("tool-" + slug)!;
    expect(evaluateTool(t, t.fields.map((f) => f[1]).join(","))).not.toMatch(
      /NaN|Infinity/,
    );
    expect(() => evaluateTool(t, "x")).toThrow();
  },
);
it("checks weighted credits, a required grade, and a signed definite integral", () => {
  expect(evaluateTool(findTool("tool-required-final")!, "80,40,86")).toBe(
    "90 במבחן",
  );
  expect(evaluateTool(findTool("tool-credits-mean")!, "60,1,90,2")).toBe(
    "80 נקודות",
  );
  expect(evaluateTool(findTool("tool-integral-line")!, "2,1,3,0")).toContain(
    "12",
  );
  expect(() =>
    evaluateTool(findTool("tool-credits-mean")!, "90,0,80,0"),
  ).toThrow();
});
import { parseFeed } from "../scripts/editorial/discovery";
import { monthLab } from "../scripts/editorial/calendar-lab";
import { calendars } from "../src/lib/learning/calendar-collections";
import { readCatalog } from "../scripts/editorial/catalog";
it("keeps individual source scopes and inclusive ISO date ranges", () => {
  for (const c of calendars) {
    expect(new URL(c.source).protocol).toBe("https:");
    expect(c.dates.length).toBeGreaterThanOrEqual(4);
    for (const [, a, b] of c.dates) {
      expect(new Date(a).toISOString().slice(0, 10)).toBe(a);
      expect(a <= b).toBe(true);
    }
  }
});
it("preserves RSS cadence and handles Atom entries with distinct publication and update times", () => {
  expect(
    parseFeed(
      "<rss><channel><ttl>120</ttl><item><title>Alpha</title></item></channel></rss>",
    ).ttl,
  ).toBe(120);
  const { items } = parseFeed(
    '<feed><entry><link rel="alternate" href="https://example.org/e"/><title>Entry</title><published>2026-01-01</published><updated>2026-02-05</updated></entry></feed>',
  );
  expect(items[0]).toEqual({
    title: "Entry",
    link: "https://example.org/e",
    pubDate: "2026-01-01",
  });
  expect(() => parseFeed("<!DOCTYPE xml><feed/>")).toThrow();
});
it("refreshes the same calendar workshop across leap years and the Israel month boundary", () => {
  const early = monthLab(new Date("2028-02-10T12:00Z")),
    end = monthLab(new Date("2028-02-29T23:30Z"));
  expect(early.sections.at(-1)?.text).toContain("29 ימים");
  expect(end.sections.at(-1)?.text).toContain("31 ימים");
  expect(end.slug).toBe(early.slug);
  expect(end.version).not.toBe(early.version);
  expect(monthLab(new Date("2028-02-23")).version).toBe(early.version);
});
it("covers every published baseline workshop with a distinct, nonempty follow-up", () => {
  const workshops = readCatalog().map(
    (g) => g.sections.find((s) => s.heading === "נסו בעצמכם")?.text,
  );
  expect(new Set(workshops).size).toBe(workshops.length);
  expect(workshops.every((s) => s && s.split(/\s+/).length >= 15)).toBe(true);
});
import { holidayCandidates } from "../scripts/editorial/calendar-discovery";
import { scienceTools } from "../src/lib/learning/science-tools";
it("rejects mislabeled festival dates and accepts licensed dates independently confirmed by the Hebrew calendar", () => {
  const check = (date: string) =>
    holidayCandidates(
      { items: [{ title: "Purim", category: "holiday", date }] },
      new Date("2026-12-01"),
      "https://www.hebcal.com/hebcal",
    );
  expect(check("2027-03-23")).toHaveLength(1);
  expect(check("2027-03-24")).toHaveLength(0);
  expect(check("2035-03-23")).toHaveLength(0);
});
it("checks every new calculator against a reference answer", () => {
  const expected = [
    12,
    24,
    5,
    2,
    900,
    9 * Math.PI,
    21,
    36 * Math.PI,
    12 * Math.PI,
    6,
    5,
    5,
    3,
    40,
    54,
    4,
    Math.PI,
    45,
    7,
    12,
    7,
    4.4,
    15,
    30,
    1,
    Math.sqrt(6),
    2,
    5.5,
    3,
    170,
    0.2,
    58.8,
    6,
    68,
    20,
    60,
    216,
    20,
    10.16,
    264,
    9,
    14,
    12,
  ];
  expect(scienceTools.length).toBe(expected.length);
  scienceTools.forEach((t, i) =>
    expect(
      parseFloat(t.calculate(t.fields.map((f) => +f[1])).replaceAll(",", "")),
    ).toBeCloseTo(expected[i], 5),
  );
});
import { readSkyClaim } from "../scripts/editorial/skywatch";
import { studioItems } from "../src/lib/learning/studio";
import { resources } from "../src/lib/learning/catalog";
import extraBank from "../src/lib/learning/additional-questions.json";
it("publishes only an evidenced dated routine astronomy bulletin", () => {
  const url =
      "https://science.nasa.gov/solar-system/skywatching/skywatching-tips/whats-up-december-2026-skywatching-tips-from-nasa/",
    at = new Date("2026-12-01T17:00:05Z");
  const html =
    '<link rel="canonical" href="' +
    url +
    '"><meta property="article:published_time" content="' +
    at.toISOString() +
    '"><li>Dec. 13-14: The Geminids peak overnight.</li>';
  expect(readSkyClaim(url, html, at)?.event).toBe("2026-12-13");
  expect(
    readSkyClaim(url, html.replace("peak overnight", "may be cancelled"), at),
  ).toBeNull();
  expect(readSkyClaim(url, html.replace("13-14", "30-34"), at)).toBeNull();
  expect(readSkyClaim(url, html, new Date(0))).toBeNull();
});
it("validates the standalone studio and authored lesson registries", () => {
  expect(new Set(studioItems.map((s) => s.slug)).size).toBe(6);
  expect(new Set(resources.map((r) => r.slug)).size).toBe(resources.length);
  for (const [key, row] of Object.entries(extraBank)) {
    expect(findResource(key)).toBeDefined();
    expect(row).toHaveLength(5);
    expect(new Set(row.slice(1, 4)).size).toBe(3);
  }
});

it("keeps a mismatched pair visible until the learner covers it, then accepts both pairs", () => {
  const key = "garden-memory-pairs";
  for (let layout = 0; layout < 6; layout++) {
    const initial = [0, -1, -1, layout];
    const first = board(key, initial).turns[0].next;
    const options = board(key, first).turns;
    const mismatch = options.find((t) =>
      board(key, t.next).view.includes("שני ציורים שונים"),
    );
    expect(mismatch).toBeDefined();
    expect(board(key, mismatch!.next).turns[0].next).toEqual(initial);
    const pair = options.find((t) =>
      board(key, t.next).view.includes("מצאתם זוג"),
    );
    const rest = board(key, board(key, pair!.next).turns[0].next);
    expect(rest.turns).toHaveLength(2);
    const last = board(key, rest.turns[0].next).turns[0];
    expect(board(key, last.next).won).toBe(true);
  }
});

import { arithmeticCards } from "../src/lib/learning/arithmetic-cards";
import { isolateMath } from "../src/lib/learning/math-direction";

it("pairs each early arithmetic activity with its printable number or counting strip", () => {
  const sheets = worksheets.filter(sheet => sheet.slug.startsWith("count-") && sheet.subjects?.some(subject => ["חשבון", "מתמטיקה"].includes(subject)));
  expect(Object.keys(arithmeticCards).sort()).toEqual(sheets.map(sheet => sheet.slug).sort());
  for (const sheet of sheets) {
    expect(sheet.preview).toMatch(/[0-9]/);
    expect(arithmeticCards[sheet.slug].cells.length).toBeGreaterThan(1);
    expect(arithmeticCards[sheet.slug].label).toBeTruthy();
  }
  expect(isolateMath("השלימו 3 + □ = 5.").replace(/\u00a0/g, " ")).toBe("השלימו \u20663 + □ = 5\u2069.");
});
