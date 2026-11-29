/**
 * Single source of truth for zones and games.
 *
 * To add a game:
 *   1. add an entry here (playable: true),
 *   2. create src/games/<slug>/index.tsx implementing GameProps,
 *   3. register its loader in src/games/loaders.ts,
 *   4. run `npm run db:seed` (or restart production) to sync the Game table.
 */
export type ZoneKey =
  | "treasure-island"
  | "racing-world"
  | "dino-park"
  | "space-station"
  | "underwater"
  | "candy-kingdom"
  | "class-stadium"
  | "amusement-park";

export type ZoneDef = {
  key: ZoneKey;
  nameHe: string;
  emoji: string;
  taglineHe: string;
  /** gradient stops */
  from: string;
  to: string;
  /** position on the world map, in % of the map box */
  x: number;
  y: number;
};

export const ZONES: ZoneDef[] = [
  { key: "treasure-island", nameHe: "אי האוצרות", emoji: "🏝️", taglineHe: "מחפשים אוצרות נסתרים", from: "#ffd866", to: "#ff8a3d", x: 22, y: 16 },
  { key: "racing-world", nameHe: "עולם המרוצים", emoji: "🏎️", taglineHe: "על המקומות, היכון, צא!", from: "#ff7a7a", to: "#e11d48", x: 74, y: 13 },
  { key: "dino-park", nameHe: "פארק הדינוזאורים", emoji: "🦖", taglineHe: "חשבון עם חברים ענקיים", from: "#7fe3a0", to: "#16a34a", x: 50, y: 31 },
  { key: "space-station", nameHe: "תחנת החלל", emoji: "🚀", taglineHe: "אותיות בין הכוכבים", from: "#8b7bff", to: "#3a157a", x: 20, y: 48 },
  { key: "underwater", nameHe: "העולם התת־ימי", emoji: "🐠", taglineHe: "צוללים למבוך הכחול", from: "#6fd0ff", to: "#0b64ad", x: 78, y: 47 },
  { key: "candy-kingdom", nameHe: "ממלכת הממתקים", emoji: "🍭", taglineHe: "צבעים מתוקים ויצירה", from: "#ff9fd0", to: "#d946ef", x: 48, y: 64 },
  { key: "class-stadium", nameHe: "אצטדיון הכיתה", emoji: "⚽", taglineHe: "בועטים לשער!", from: "#a3e635", to: "#15803d", x: 22, y: 82 },
  { key: "amusement-park", nameHe: "פארק השעשועים", emoji: "🎡", taglineHe: "זיכרון, כיף והפתעות", from: "#ffc531", to: "#f43f8e", x: 76, y: 82 },
];

export type GameDef = {
  slug: string;
  titleHe: string;
  descriptionHe: string;
  emoji: string;
  zone: ZoneKey;
  /** what the child practises — shown to parents/teacher */
  skillHe: string;
  playable: boolean;
};

export const GAMES: GameDef[] = [
  // ── the first 8 games ─────────────────────────────────────────────────
  { slug: "racing", titleHe: "מרוץ מכוניות", descriptionHe: "עוברים נתיב, אוספים כוכבים ונזהרים מהקונוסים!", emoji: "🏎️", zone: "racing-world", skillHe: "קשב ותגובה", playable: true },
  { slug: "penalty", titleHe: "בעיטת עונשין", descriptionHe: "חמש בעיטות לשער — תצליחו לעבור את השוער?", emoji: "⚽", zone: "class-stadium", skillHe: "תזמון ודיוק", playable: true },
  { slug: "treasure-hunt", titleHe: "ציד האוצרות", descriptionHe: "מוצאים את כל האוצרות שמתחבאים באי.", emoji: "💎", zone: "treasure-island", skillHe: "התבוננות ופרטים", playable: true },
  { slug: "memory", titleHe: "משחק הזיכרון", descriptionHe: "הופכים קלפים ומוצאים זוגות של חברים מהכיתה.", emoji: "🃏", zone: "amusement-park", skillHe: "זיכרון", playable: true },
  { slug: "letter-catcher", titleHe: "תופסים אותיות", descriptionHe: "תופסים בסל את האות הנכונה לפני שהיא בורחת.", emoji: "🔤", zone: "space-station", skillHe: "זיהוי אותיות", playable: true },
  { slug: "math-monsters", titleHe: "מפלצות החשבון", descriptionHe: "עוזרים למפלצות החמודות לפתור תרגילים.", emoji: "👾", zone: "dino-park", skillHe: "חיבור וחיסור", playable: true },
  { slug: "maze", titleHe: "מבוך ההרפתקאות", descriptionHe: "מוצאים את הדרך אל אשכול הענבים.", emoji: "🧭", zone: "underwater", skillHe: "תכנון והתמצאות", playable: true },
  { slug: "paint", titleHe: "צובעים ומציירים", descriptionHe: "לוח ציור קסום עם דפי צביעה.", emoji: "🎨", zone: "candy-kingdom", skillHe: "יצירתיות", playable: true },
  // ── 17 class games: the children of the class are the characters ──────
  { slug: "pirate-count", titleHe: "סופרים מטבעות", descriptionHe: "כמה מטבעות מצאו הפיראטים של הכיתה?", emoji: "🪙", zone: "treasure-island", skillHe: "מנייה", playable: true },
  { slug: "map-puzzle", titleHe: "פאזל המפה", descriptionHe: "מרכיבים את מפת האוצר יחד עם צוות המשלחת מהכיתה.", emoji: "🗺️", zone: "treasure-island", skillHe: "תפיסה חזותית", playable: true },
  { slug: "pit-stop", titleHe: "עצירת מוסך", descriptionHe: "מתקנים את המכונית של חבר מהכיתה לפי הסדר.", emoji: "🔧", zone: "racing-world", skillHe: "רצף ופעולות", playable: true },
  { slug: "traffic-lights", titleHe: "רמזור חכם", descriptionHe: "עוזרים לחברים מהכיתה לחצות בבטחה.", emoji: "🚦", zone: "racing-world", skillHe: "זהירות בדרכים", playable: true },
  { slug: "dino-eggs", titleHe: "ביצי הדינוזאור", descriptionHe: "ממיינים ביצים מהקטנה לגדולה עם שומרי הדינוזאורים.", emoji: "🥚", zone: "dino-park", skillHe: "סדר וגודל", playable: true },
  { slug: "fossil-dig", titleHe: "חופרים מאובנים", descriptionHe: "חופרים עם הארכיאולוגים של הכיתה ומגלים שלד.", emoji: "🦴", zone: "dino-park", skillHe: "סבלנות ודיוק", playable: true },
  { slug: "word-rocket", titleHe: "טיל המילים", descriptionHe: "בונים את השמות של ילדי הכיתה מאותיות.", emoji: "🛰️", zone: "space-station", skillHe: "ראשית קריאה", playable: true },
  { slug: "planet-sort", titleHe: "מסדרים כוכבי לכת", descriptionHe: "האסטרונאוטים של הכיתה ממיינים — לאיזה כוכב?", emoji: "🪐", zone: "space-station", skillHe: "מיון", playable: true },
  { slug: "bubble-pop", titleHe: "בועות המספרים", descriptionHe: "מפוצצים בועות לפי הסדר עם הצוללים מהכיתה.", emoji: "🫧", zone: "underwater", skillHe: "רצף מספרים", playable: true },
  { slug: "fish-patterns", titleHe: "דגים בדוגמה", descriptionHe: "מה בא אחרי? ממשיכים את הדוגמה.", emoji: "🐟", zone: "underwater", skillHe: "דפוסים", playable: true },
  { slug: "cake-maker", titleHe: "אופים עוגה", descriptionHe: "מקשטים עוגת יום הולדת לחבר או חברה מהכיתה.", emoji: "🎂", zone: "candy-kingdom", skillHe: "יצירתיות", playable: true },
  { slug: "candy-shop", titleHe: "חנות הממתקים", descriptionHe: "חברים מהכיתה באים לקנות — סופרים ומחשבים.", emoji: "🍬", zone: "candy-kingdom", skillHe: "חשבון וכסף", playable: true },
  { slug: "basket-shots", titleHe: "קולעים לסל", descriptionHe: "קולעים לסל, וכל הקבוצה מעודדת.", emoji: "🏀", zone: "class-stadium", skillHe: "קואורדינציה", playable: true },
  { slug: "relay-race", titleHe: "מרוץ שליחים", descriptionHe: "כל הכיתה רצה יחד ומעבירה את המקל.", emoji: "🏃", zone: "class-stadium", skillHe: "שיתוף פעולה", playable: true },
  { slug: "balloon-letters", titleHe: "בלוני האותיות", descriptionHe: "באיזו אות מתחיל השם של החבר?", emoji: "🎈", zone: "amusement-park", skillHe: "זיהוי אותיות", playable: true },
  { slug: "carousel-rhymes", titleHe: "קרוסלת החרוזים", descriptionHe: "איזו מילה מתחרזת? החברים על הקרוסלה.", emoji: "🎠", zone: "amusement-park", skillHe: "מודעות פונולוגית", playable: true },
  { slug: "music-maker", titleHe: "מנגנים יחד", descriptionHe: "להקת הכיתה מנגנת — ואתם איתה.", emoji: "🎵", zone: "amusement-park", skillHe: "מוזיקה וקצב", playable: true },
];

export function getGame(slug: string): GameDef | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function getZone(key: string): ZoneDef | undefined {
  return ZONES.find((z) => z.key === key);
}

export function gamesInZone(zone: ZoneKey): GameDef[] {
  return GAMES.filter((g) => g.zone === zone);
}
