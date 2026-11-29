export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: { key: Difficulty; labelHe: string; emoji: string }[] = [
  { key: "easy", labelHe: "קל", emoji: "🌱" },
  { key: "medium", labelHe: "בינוני", emoji: "🌟" },
  { key: "hard", labelHe: "אלופים", emoji: "🚀" },
];

/** What a game reports when a round ends. `score` is clamped to 0..maxScore. */
export type GameResult = { score: number; maxScore: number };

export type SoundName = "tap" | "good" | "bad" | "win" | "pop";

/** Contract every mini-game component implements. */
export type GameProps = {
  difficulty: Difficulty;
  /** Call exactly once when the round is over. The shell shows the celebration. */
  onFinish: (result: GameResult) => void;
  /** Plays a short sound effect — a no-op while the app is muted (the default). */
  sound: (name: SoundName) => void;
};
