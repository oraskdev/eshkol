export const STORY_THEMES: Record<string, { nameHe: string; from: string; to: string }> = {
  space: { nameHe: "חלל", from: "#6d5dfc", to: "#1b1145" },
  treasure: { nameHe: "אוצר", from: "#ffd866", to: "#ff8a3d" },
  dino: { nameHe: "דינוזאורים", from: "#7fe3a0", to: "#16a34a" },
  sea: { nameHe: "ים", from: "#6fd0ff", to: "#0b64ad" },
  candy: { nameHe: "ממתקים", from: "#ff9fd0", to: "#d946ef" },
  party: { nameHe: "חגיגה", from: "#ffc531", to: "#f43f8e" },
  night: { nameHe: "לילה טוב", from: "#4338ca", to: "#0f172a" },
  class: { nameHe: "הכיתה", from: "#9b66fb", to: "#6525d3" },
};

export const STORY_TYPE_HE: Record<string, string> = {
  STORY: "הרפתקאות הכיתה",
  TEACHER_MESSAGE: "מסרים מהמורה",
  AI_STORY: "סיפורים מיוחדים",
  CELEBRATION: "חגיגות",
  BEDTIME: "סיפורי לילה טוב",
};

export function themeOf(key: string) {
  return STORY_THEMES[key] ?? STORY_THEMES.class;
}
