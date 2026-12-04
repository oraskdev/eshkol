import { expect, it } from "vitest";
import keys from "../src/lib/learning/worksheet-answers.json";
import texts from "../src/lib/learning/text-sources.json";

function answers(slug: keyof typeof keys) {
  return keys[slug].map((k) => k.answer);
}
function rank(x: number[], convention: "mean" | "first") {
  return x.map((v) => {
    const first = 1 + x.filter((n) => n < v).length,
      last = x.filter((n) => n <= v).length;
    return convention === "mean" ? (first + last) / 2 : first;
  });
}
it("recomputes pooled ranks from observations and ties before returning to input order", () => {
  const actual = rank([12, 5, 12, 8], "mean");
  expect(answers("restore-midrank-to-input")).toEqual([
    String(actual[3]),
    String(actual[0]),
    "לא",
  ]);
  const seven = [4, 7, 7, 7, 10];
  expect(answers("rank-two-conventions")).toEqual([
    String(rank(seven, "first")[1]),
    String(rank(seven, "mean")[1]),
    "ב",
  ]);
  const six = rank([1, 2, 3, 3, 4, 5], "mean"),
    sum = six.reduce((x, y) => x + y, 0);
  expect(answers("midrank-sum-audit")).toEqual([
    String(sum),
    String(six[2] + six[3]),
    String(sum - (1 + 2 + 3 + 3 + 5 + 6)),
  ]);
});
it("locates the actual words in the public domain primary text", () => {
  const ps = texts.find((t) => t.lesson === "psalm-121-address-shift")!;
  const [a, b, c] = ps.passages.map((v) => v.text.split(" "));
  expect(answers("psalm-question-answer-bridge")).toEqual([
    a.at(-3),
    b[0],
    "לא",
  ]);
  expect(a.at(-1)).toBe(b[0]);
  expect(answers("psalm-suffix-cards")).toEqual([
    a.at(-1),
    c.find((w) => w === "רגלך"),
    "ב",
  ]);
  expect(answers("psalm-stage-or-evidence")).toEqual(["א", c[3], "א"]);
});
it("replays the printed signal transitions and missing legend", () => {
  const legends = {
    old: { כוכב: "כתף", פס: "נפנוף" },
    now: { כוכב: "כתף", פס: "מחיאה" },
  };
  const still = Object.keys(legends.now).filter(
    (k) =>
      legends.now[k as keyof typeof legends.now] ===
      legends.old[k as keyof typeof legends.old],
  );
  expect(answers("movement-legend-one-change")).toEqual([
    still[0],
    "א",
    Object.keys(legends.now).find(
      (k) => legends.now[k as keyof typeof legends.now] === "מחיאה",
    ),
  ]);
  expect(answers("movement-legend-sequence")).toEqual([
    "א",
    String(["עיגול", "פס", "עיגול"].filter((k) => k === "פס").length),
    "פס",
  ]);
  expect(answers("movement-legend-missing-key")).toEqual([
    "ריבוע",
    "א",
    "מחיאה",
  ]);
});

function check(slug: keyof typeof keys, expected: (number | string)[]) {
  expect(answers(slug)).toEqual(expected.map(String));
}
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  return (s[Math.floor((s.length - 1) / 2)] + s[Math.floor(s.length / 2)]) / 2;
};
const mad = (v: number[]) => median(v.map((x) => Math.abs(x - median(v))));
it("checks empirical jumps, raw median deviations and complete paired changes", () => {
  const t = [1, 3, 3, 8, 10],
    count = (s: number) => t.filter((x) => x <= s).length;
  check("cdf-flat-interval", [count(3) / t.length, count(7) - count(4), "לא"]);
  check("cdf-jump-reconstruction", [
    8 * 0.25,
    8 * (0.625 - 0.25),
    8 * (1 - 0.625),
  ]);
  check("cdf-bounds-from-two-counters", [7 - 4, 7 - (4 - 1), (10 - 7) / 10]);
  const v = [3, 7, 8, 11, 17];
  check("mad-two-sorts", [median(v), Math.abs(3 - median(v)), mad(v)]);
  const flat = [6, 6, 6, 9, 14];
  check("mad-zero-with-outlier", [
    flat.filter((x) => x === median(flat)).length,
    mad(flat),
    "לא",
  ]);
  const y = [2, 4, 5, 6, 8];
  check("mad-change-of-unit", [
    mad(y.map((x) => 10 + x)),
    mad(y.map((x) => 10 * x)),
    "א",
  ]);
  const paired = (a: number[], b: number[]) => b.map((x, i) => x - a[i]);
  const improves = (v: number[]) => v.filter((x) => x < 0).length;
  const p = paired([9, 5, 8], [6, 7, 7]);
  check("pair-rows-before-subtracting", [p[0], improves(p), "א"]);
  const b = [3, 6, 9];
  check("pairing-same-mean-different-count", [
    improves(paired(b, [2, 5, 8])),
    improves(paired(b, [8, 2, 5])),
    mean(paired(b, [8, 2, 5])),
  ]);
  const c = paired([8, 6, 10], [7, 5, 6]);
  check("pair-incomplete-followup", [c.length, mean(c), "לא"]);
});
function reachable(edges: string[], start: string) {
  const visited = new Set([start]);
  for (const vertex of visited)
    for (const [a, b] of edges) {
      if (a === vertex) visited.add(b);
      if (b === vertex) visited.add(a);
    }
  return visited;
}
function bridges(edges: string[]) {
  return edges.filter(
    (edge, i) =>
      !reachable(
        edges.filter((_, j) => i !== j),
        edge[0],
      ).has(edge[1]),
  );
}
it("replays closures and room assignments against finite graphs", () => {
  const twin = ["ab", "bc", "ca", "de", "ef", "fd", "cd"];
  check("bridge-two-courtyards", [
    reachable(twin.slice(0, -1), "a").size,
    "ב",
    bridges(twin).length,
  ]);
  check("bridge-backup-link", [bridges(["ab", "bc", "cd", "ac"]).length, 2, 3]);
  const g = ["ab", "bc", "ca", "cd", "ef"];
  const components = (edges: string[]) =>
    new Set([..."abcdef"].map((v) => [...reachable(edges, v)].sort().join("")))
      .size;
  check("bridge-already-split", [
    components(g),
    components(g.slice(0, -1)),
    "ב",
  ]);
  const perms = (s: string): string[] =>
    s.length
      ? [...s].flatMap((c) => perms(s.replace(c, "")).map((t) => c + t))
      : [""];
  const schedules = (s: string, arrows: string[]) =>
    perms(s).filter((p) =>
      arrows.every(([a, b]) => p.indexOf(a) < p.indexOf(b)),
    );
  const sched = schedules("abcd", ["ac", "bc", "cd"]);
  check("order-two-valid-schedules", [
    new Set(sched.map((s) => s[0])).size,
    "ב",
    sched.length,
  ]);
  expect(schedules("abcd", ["ca", "ab", "bc"])).toHaveLength(0);
  check("order-stalled-project", ["ד", 3, "א"]);
  expect(schedules("abcd", ["ab", "bd", "cd"])).toContain("acbd");
  check("order-independent-pair", ["כן", "א", "מדידה"]);
  // Each string describes the nodes assigned to the second shift. Node a is initially fixed to the first.
  const colors = (nodes: string, edges: string[]) =>
    Array.from({ length: 2 ** nodes.length }, (_, mask) =>
      [...nodes].filter((_, i) => mask & (1 << i)).join(""),
    ).filter(
      (s) =>
        !s.includes("a") &&
        edges.every(([u, v]) => s.includes(u) !== s.includes(v)),
    );
  const square = ["ab", "bc", "cd", "da"];
  expect(colors("abcd", square)).toEqual(["bd"]);
  expect(colors("abcd", [...square, "ac"])).toHaveLength(0);
  check("teams-four-cycle-extra-link", ["ג", 3, "לא"]);
  const dis = ["ab", "bc", "de"];
  check("teams-independent-components", [
    1,
    colors("abcde", dis).length,
    colors("abcde", [...dis, "cd"])[0].includes("d") ? 2 : 1,
  ]);
  const star = colors("abcde", ["ab", "ac", "ad", "ae"]);
  check("teams-color-or-capacity", [star[0].length, "כן", "לא"]);
  const maximum = (options: number[][], i = 0, used: number[] = []): number =>
    i === options.length
      ? used.length
      : Math.max(
          maximum(options, i + 1, used),
          ...options[i]
            .filter((x) => !used.includes(x))
            .map((x) => maximum(options, i + 1, [...used, x])),
        );
  const shortage = [
    [1, 2],
    [1, 2],
    [1, 2],
    [3, 4],
  ];
  expect(
    maximum([
      [1, 2],
      [1, 2],
      [1, 2, 3],
      [3, 4],
    ]),
  ).toBe(4);
  check("matching-bottleneck-certificate", [
    new Set(shortage.slice(0, 3).flat()).size,
    maximum(shortage),
    "א",
  ]);
  expect(maximum([[1], [1, 2], [2, 3]])).toBe(3);
  check("matching-reroute-chain", [3, "ג", 2]);
  check("matching-maximum-or-stuck", ["לא", 1, maximum([[1, 2], [2]]) - 1]);
});

it("checks each invitation against its time expression and calendar clues", () => {
  const preposition = (type: "clock" | "day" | "month") =>
    ({ clock: "at", day: "on", month: "in" })[type];
  expect(answers("club-poster-time-slots")).toEqual([
    preposition("month"), preposition("day"), preposition("clock"),
  ]);
  const extraneous = "on next Monday".replace("next Monday", "").trim();
  expect(answers("calendar-editor-crossout")).toEqual([
    extraneous, preposition("day"), preposition("clock"),
  ]);
  const slips = ["Rehearsals begin in October.", "Bring the drum on Sunday.", "Ring the bell at seven."];
  const card = (word: string) => "ABC"[slips.findIndex(slip => slip.includes(word))];
  expect(answers("timetable-anonymous-slip")).toEqual([
    card("seven"), card("October"), card("drum"),
  ]);
});

it("matches the bilingual interview tasks to completed events and ongoing experience", () => {
  const interview = ["Have you ever drawn a poster?", "When did you draw the blue poster?", "Did you draw it at school?"];
  const exhibit = ["We have shown six films so far.", "We showed six films last year.", "When did you show the first film?"];
  const card = (deck: string[], cue: string) => "ABC"[deck.findIndex(statement => statement.includes(cue))];
  expect(answers("interview-experience-switch")).toEqual([
    card(interview, "ever"), card(interview, "When"), "paint",
  ]);
  const reportingVerb = { thirdPersonSingularAuxiliary: "has", pastOfRecord: "recorded", infinitiveOfMade: "make" };
  expect(answers("newsroom-timeline-verbs")).toEqual(Object.values(reportingVerb));
  expect(answers("unfinished-exhibition-log")).toEqual([
    card(exhibit, "so far"), card(exhibit, "last year"), card(exhibit, "When"),
  ]);
});
