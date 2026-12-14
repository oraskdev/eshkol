import { expect, it } from "vitest";
import { publicGames, isPlayableActivity } from "../src/lib/learning/public-games";
import { puzzleIndex } from "../src/lib/learning/puzzle-index";
import { guides, guidePath } from "../src/lib/activity-guides";

it("counts each public game once, including playable activities and excluding share-only guides", () => {
  const links = publicGames.map(game => game.href);
  expect(new Set(links).size).toBe(links.length);
  expect(links.filter(path => path.startsWith("/games/"))).toEqual(puzzleIndex.map(([key]) => "/games/" + key));
  expect(links.filter(path => path.startsWith("/activities/")).sort()).toEqual([
    "/activities/first-grade-app", "/activities/sixth-grade-graduation-quiz",
  ]);
  for (const guide of guides) expect(links.includes(guidePath(guide))).toBe(isPlayableActivity(guide.slug));
});
