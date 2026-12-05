import { expect, it } from "vitest";
import { board, startPuzzle } from "../src/lib/learning/puzzle-engine";
import { puzzleIndex } from "../src/lib/learning/puzzle-index";

// Games run in the browser from the opening position, so each one must offer moves and be winnable.
for (const [slug] of puzzleIndex) {
  it("can be won from its opening position: " + slug, () => {
    const layouts = slug === "garden-memory-pairs" ? [0, 1, 2, 3, 4, 5] : [null];
    for (const layout of layouts) {
      const start = startPuzzle(slug).slice();
      if (layout !== null) start[3] = layout;
      expect(board(slug, start).turns.length).toBeGreaterThan(0);
      const seen = new Set([String(start)]);
      let frontier = [start], won = false;
      for (let depth = 0; depth < 200 && frontier.length && !won; depth++) {
        const next = [];
        for (const s of frontier) {
          for (const t of board(slug, s).turns) {
            const key = String(t.next);
            if (seen.has(key)) continue;
            seen.add(key);
            if (board(slug, t.next).won) { won = true; break; }
            next.push(t.next);
          }
          if (won || seen.size > 200000) break;
        }
        frontier = next;
      }
      expect(won).toBe(true);
    }
  });
}
