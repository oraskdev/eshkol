import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import questions from "../src/lib/learning/additional-questions.json";

function check(sheet: keyof typeof answers, result: (string | number)[]) {
  expect(answers[sheet].map(row => row.answer)).toEqual(result.map(String));
}
const yes = (condition: boolean) => condition ? "כן" : "לא";

it("distinguishes countable units, unmeasured material and article meanings", () => {
  const order = { sheets: 4, rolls: 1, loose: null };
  const unit = (n: number, name: string) => n === 1 ? name : name + "s";
  check("paper-order-unit-label", [unit(order.sheets, "sheet"), unit(order.rolls, "roll"), "C"]);
  const questionsAbout = { bottles: "many", oil: "much" };
  check("kitchen-jug-shopping-english", [questionsAbout.bottles, questionsAbout.oil, "לא"]);
  const use = { researchConclusion: "A", printerSupply: "B", foldedFan: "C" };
  check("newsletter-paper-meanings", [use.researchConclusion, use.printerSupply, use.foldedFan]);
  check("classroom-advice-translation", ["B", "A", unit(1, "piece")]);
  expect(questions["compare-partitive-measures"][1]).toBe("three sheets of blank paper");
});

it("reconstructs past-event order from the evidence available to the listener", () => {
  const ordered = ["U", "A", "L"];
  check("rehearsal-tape-before-arrival", [ordered[0], ordered[1], "לא"]);
  const script = (signMade: number, hallOpened: number) => signMade < hallOpened ? "A" : "B";
  check("museum-audio-past-anchor", [script(8, 9), "written", script(10, 9)]);
  const times = { inspectorEntered: 0, announcementStarted: 5, announcementEnded: 6, trainLeft: 11 };
  check("station-announcement-sequence", [yes(times.announcementEnded < times.trainLeft),
    yes(times.announcementStarted < times.inspectorEntered), "8:" + times.trainLeft]);
  const compatibleHistories = ["ABC", "BAC"];
  check("interview-uncertain-order", [compatibleHistories[0].at(-1)!,
    yes(compatibleHistories.every(order => order.indexOf("A") < order.indexOf("B"))), 1]);
  expect(questions["oral-history-event-before-reference"][1]).toBe("צלצול הפעמון");
});

it("plays back the two musical layers, including rests and changes of timbre", () => {
  const symbols = ["ירח", "שמש", "שמש", "ירח"];
  const changed = [...symbols.slice(0, -1), "שמש"];
  check("ostinato-rebuild-missing-measure", [symbols[2], symbols[0] === "ירח" ? "טפיחה" : "מחיאה",
    yes(changed.every((symbol, i) => symbol === symbols[i]))]);
  const first = { voice: "ים", beats: ["טפיחה", "מחיאה", "טפיחה"] };
  const second = { voice: "גל", beats: first.beats };
  const third = { voice: second.voice, beats: ["מחיאה", "מחיאה", "טפיחה"] };
  check("ostinato-singer-and-drummer", [second.beats === first.beats ? "קול" : "ליווי", third.beats[0], "לא"]);
  const sequence = ["מחיאה", "שקט", "טפיחה"];
  const twice = sequence.concat(sequence);
  check("ostinato-silent-beat-cards", [twice[2], twice.filter(beat => beat === "מחיאה").length, twice[4]]);
  const original = [1, 0, 1, 0], woodenSpoon = [1, 0, 1, 0], moved = [1, 1, 0, 0];
  check("ostinato-change-instrument-or-pattern", [
    woodenSpoon.every((v, i) => v === original[i]) ? "א" : "ב",
    1 + moved.findIndex((v, i) => v !== original[i]), yes(original.join() === [1, 0, 1, 0].join()),
  ]);
  expect(questions["music-ostinato-accompaniment"][1]).toContain("באותם מקומות");
});

it("derives PCM time from complete interleaved frames and payload boundaries", () => {
  const frameBoundaries = Array.from({length: 8}, (_, i) => i * 4);
  const width = 2 * 3;
  check("pcm-channel-audit", [width, 7200 / width, 7200 / width / 600]);
  check("pcm-trim-on-frame", [Math.max(...frameBoundaries.filter(b => b < 14)),
    Math.min(...frameBoundaries.filter(b => b > 14)), frameBoundaries.filter(b => b >= 4 && b < 16).length]);
  const payload = 2180 - 80;
  check("pcm-data-versus-container", [payload, payload / 2, yes(payload / 2 / 150 === 7)]);
  const options = [{id:"A", channels:2, frames:800, rate:200}, {id:"B", channels:1, frames:800, rate:200},
    {id:"C", channels:2, frames:800, rate:400}];
  const mix = options.find(x => x.channels === 2 && x.frames / x.rate === 4)!;
  check("pcm-export-tradeoff", [mix.id, mix.frames * mix.channels, 4 * options[2].rate]);
  expect(questions["pcm-audio-frames"][1]).toBe(120 / 40 + " שניות");
});

it("decodes raster coordinates separately from whitespace and sample range", () => {
  const raster = [["אדום","ירוק"],["כחול","שחור"]];
  const revised = [["אדום","ירוק"],["כחול","לבן"]];
  check("ppm-decode-postcard", [raster[0][1], raster[1][0], revised.flat().filter((p,i) => p !== raster.flat()[i]).length]);
  const stream = "1 0 0 0 1 0\n0 0 1 0 0 0 1 1 0 0 1 1";
  const values = (s: string) => s.trim().split(/\s+/).map(Number);
  check("ppm-line-wrap-repair", [values(stream.split("\n")[0]).length / 3, 3 * 3,
    yes(values(stream).join() !== values(stream.replace("\n", " ")).join())]);
  const damaged = { A: [4,0,0,0,4], B: [4,0,0,0,5,0] };
  check("ppm-find-damaged-transfer", [Object.entries(damaged).find(([,v]) => v.length < 2 * 3)![0],
    Math.max(...damaged.B), 4]);
  const original = [["A","B","C"],["D","E","F"]];
  const transposed = original[0].map((_, col) => original.map(row => row[col]));
  check("ppm-transpose-mosaic", [transposed[0].length, transposed[1][1], transposed.flat().length * 3]);
  expect(questions["ppm-plain-pixel-map"][1]).toContain("השורה השנייה");
});
