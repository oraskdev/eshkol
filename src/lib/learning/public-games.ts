import { guides, guidePath } from "../activity-guides";
import { puzzleIndex } from "./puzzle-index";

// These activities have a playable board on their public guide page.
export function isPlayableActivity(slug: string) {
  return slug === "first-grade-app" || slug === "sixth-grade-graduation-quiz";
}

// Keep the homepage, /games and the acceptance report on one public inventory.
// The classroom registry has a different audience and separate access rules.
export const publicGames = [
  ...puzzleIndex.map(([slug, title, description, subject]) => ({
    href: "/games/" + slug, title, description, subject,
  })),
  ...guides.filter(g => isPlayableActivity(g.slug)).map(g => ({
    href: guidePath(g), title: g.title, description: g.description, subject: null,
  })),
];
