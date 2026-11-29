/** Achievement catalogue + pure evaluation rules (unit tested). */
export type AchievementDef = {
  key: string;
  titleHe: string;
  descriptionHe: string;
  emoji: string;
  category: "start" | "games" | "learning" | "pet" | "class" | "special";
  isCertificate?: boolean;
  isManual?: boolean;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: "first_login", titleHe: "ברוכים הבאים!", descriptionHe: "נכנסתם לעולם של א׳1 בפעם הראשונה", emoji: "🎉", category: "start" },
  { key: "first_game", titleHe: "משחק ראשון", descriptionHe: "סיימתם משחק ראשון", emoji: "🎮", category: "games" },
  { key: "games_5", titleHe: "שחקנים נלהבים", descriptionHe: "סיימתם 5 משחקים", emoji: "🕹️", category: "games" },
  { key: "games_20", titleHe: "אלופי המשחקים", descriptionHe: "סיימתם 20 משחקים", emoji: "🏆", category: "games" },
  { key: "explorer", titleHe: "תעודת מגלי עולמות", descriptionHe: "שיחקתם ב־5 משחקים שונים", emoji: "🧭", category: "games", isCertificate: true },
  { key: "mission_1", titleHe: "משימה ראשונה", descriptionHe: "השלמתם משימה מהמורה", emoji: "✅", category: "class" },
  { key: "mission_5", titleHe: "גיבורי המשימות", descriptionHe: "השלמתם 5 משימות", emoji: "🚩", category: "class" },
  { key: "reader_1", titleHe: "סיפור ראשון", descriptionHe: "קראתם סיפור ראשון", emoji: "📖", category: "learning" },
  { key: "reader_5", titleHe: "אות הקריאה", descriptionHe: "קראתם 5 סיפורים", emoji: "📚", category: "learning" },
  { key: "super_reader", titleHe: "תעודת תולעת ספרים", descriptionHe: "קראתם 10 סיפורים", emoji: "🐛", category: "learning", isCertificate: true },
  { key: "math_star", titleHe: "אות החשבון", descriptionHe: "3 כוכבים במפלצות החשבון", emoji: "➕", category: "learning" },
  { key: "letters_star", titleHe: "אות האותיות", descriptionHe: "3 כוכבים בתופסים אותיות", emoji: "🔤", category: "learning" },
  { key: "artist", titleHe: "אמנים קטנים", descriptionHe: "יצרתם ציור משלכם", emoji: "🎨", category: "learning" },
  { key: "pet_hatch", titleHe: "הביצה בקעה!", descriptionHe: "פגשתם את חיית המחמד שלכם", emoji: "🐣", category: "pet" },
  { key: "pet_care", titleHe: "מטפלים מסורים", descriptionHe: "טיפלתם בחיית המחמד 10 פעמים", emoji: "💗", category: "pet" },
  { key: "streak_3", titleHe: "שלושה ימים של כיף", descriptionHe: "ביקרתם 3 ימים ברצף", emoji: "🔥", category: "start" },
  { key: "birthday", titleHe: "יום הולדת שמח!", descriptionHe: "חגגתם יום הולדת עם הכיתה", emoji: "🎂", category: "special" },
  { key: "kind_helper", titleHe: "עוזרים מכל הלב", descriptionHe: "המורה ראתה שעזרתם לחבר", emoji: "🤝", category: "class", isManual: true },
  { key: "class_star", titleHe: "כוכב הכיתה", descriptionHe: "מילה טובה מיוחדת מהמורה", emoji: "🌟", category: "class", isManual: true },
];

export type ChildStats = {
  logins: number;
  gamesPlayed: number;
  distinctGames: number;
  missionsDone: number;
  storiesRead: number;
  petHatched: boolean;
  petActions: number;
  streakDays: number;
  isBirthdayToday: boolean;
  /** best stars per game slug */
  bestStars: Record<string, number>;
  paintDone: boolean;
};

const RULES: Record<string, (s: ChildStats) => boolean> = {
  first_login: (s) => s.logins >= 1,
  first_game: (s) => s.gamesPlayed >= 1,
  games_5: (s) => s.gamesPlayed >= 5,
  games_20: (s) => s.gamesPlayed >= 20,
  explorer: (s) => s.distinctGames >= 5,
  mission_1: (s) => s.missionsDone >= 1,
  mission_5: (s) => s.missionsDone >= 5,
  reader_1: (s) => s.storiesRead >= 1,
  reader_5: (s) => s.storiesRead >= 5,
  super_reader: (s) => s.storiesRead >= 10,
  math_star: (s) => (s.bestStars["math-monsters"] ?? 0) >= 3,
  letters_star: (s) => (s.bestStars["letter-catcher"] ?? 0) >= 3,
  artist: (s) => s.paintDone,
  pet_hatch: (s) => s.petHatched,
  pet_care: (s) => s.petActions >= 10,
  streak_3: (s) => s.streakDays >= 3,
  birthday: (s) => s.isBirthdayToday,
};

/** Keys of every automatic achievement the stats qualify for. */
export function earnedAchievementKeys(stats: ChildStats): string[] {
  return Object.entries(RULES)
    .filter(([, rule]) => rule(stats))
    .map(([key]) => key);
}
