import { expect, it } from "vitest";
import { board, startPuzzle } from "../src/lib/learning/puzzle-engine";
import { publicGames } from "../src/lib/learning/public-games";
import { trips } from "../src/lib/learning/ten-bus";

it("fills each ten-frame exactly once and lets a learner correct any wrong group", () => {
  expect(publicGames.filter(g => g.href === "/games/ten-bus")).toHaveLength(1);
  expect(trips.map(t => t.aboard).sort()).toEqual([1,2,3,4,5,6,7,8,9]);
  let state = startPuzzle("ten-bus");
  for (const [i, { aboard }] of trips.entries()) {
    expect(state).toEqual([i, 0]);
    const opening = board("ten-bus", state);
    expect(new Set(opening.turns.map(t => t.label)).size).toBe(3);
    const needed = Array.from({ length: 10 }).slice(aboard).length;
    const right = opening.turns.find(t => +t.label === needed)!;
    for (const turn of opening.turns) {
      const result = board("ten-bus", turn.next);
      const total = aboard + Number(turn.label);
      expect(result.view).toContain(aboard + " + " + turn.label + " = " + total);
      expect(total).toBeLessThanOrEqual(12);
      if (turn !== right) {
        expect(result.won).toBe(false);
        expect(result.turns.find(t => t.label === turn.label)?.next).toEqual(state);
        expect(result.turns.find(t => +t.label === needed)?.next).toEqual(right.next);
        expect(result.view.normalize("NFD").replace(/[\u0591-\u05c7]/g,"")).toContain(total < 10 ? "גדולה" : "קטנה");
      }
    }
    const complete = board("ten-bus", right.next);
    expect(complete.won).toBe(i === trips.length-1);
    expect(complete.turns.length).toBe(complete.won ? 0 : 1);
    if (!complete.won) state = complete.turns[0].next;
  }
});
