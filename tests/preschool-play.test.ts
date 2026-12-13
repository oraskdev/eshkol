import { expect, it } from "vitest";
import { preschoolGames } from "../src/lib/learning/preschool-play";

const [count, table, rhymes] = preschoolGames["gan-trom-hova"];
const [train, flags, sounds] = preschoolGames["gan-hova"];

it("checks every preschool choice, clue and explanation", () => {
  const rounds = Object.values(preschoolGames).flat().flatMap(t => t.rounds);
  expect(new Set(rounds.map(r => r.prompt)).size).toBe(30);
  for (const r of rounds) {
    expect(new Set(r.options).size).toBe(3);
    expect(r.options).toContain(r.answer);
    expect(r.hint.length).toBeGreaterThan(15);
    expect(r.why.length).toBeGreaterThan(20);
  }
});

it("recounts the tray and carriage using the object or seat each question asks for", () => {
  const targets = ["●","▲","●","■",""];
  for (const [i,r] of count.rounds.entries()) {
    expect(r.shapes).toMatch(/^[▲■●]{1,5}$/);
    expect(Number(r.answer)).toBe([...r.shapes!].filter(s => !targets[i] || s === targets[i]).length);
  }
  const [a,b,c,d,e] = train.rounds.map(r => r.dots!);
  expect(train.rounds.map(r => Number(r.answer))).toEqual([a,10-b,c+1,d-1,10-e]);
});

it("allows exactly one completion for each repeating sequence", () => {
  for (const [track,size] of [[table,2],[flags,3]] as const) {
    for (const r of track.rounds) {
      expect(r.shapes!.split("?")).toHaveLength(2);
      expect(r.options.filter(s => {
        const pattern = r.shapes!.replace("?",s);
        return [...pattern].every((symbol,i) => pattern[i % size] === symbol);
      })).toEqual([r.answer]);
    }
  }
});

it("matches the target endings and initial syllables in the read-aloud choices", () => {
  for (const [track,keys] of [
    [rhymes, [/ַשׁ$/, /ַׂ?ק$/, /ִׁ?יר$/, /ַּ?ל$/, /וּז$/]],
    [sounds, [/^רַ/, /^תִּי/, /^גַּ/, /^בֹּ/, /^שָׁ/]],
  ] as const) {
    track.rounds.forEach((r,i) => expect(r.options.filter(s => keys[i].test(s))).toEqual([r.answer]));
  }
});
