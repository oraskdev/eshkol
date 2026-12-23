// Science and geography games: food chains, and continents and oceans on a schematic world map.
import { pick, shuffle, type Rng } from "./rng";

/* ---------- Food chains ---------- */
export type Critter = "plant" | "seed" | "flower" | "algae" | "insect" | "spider" | "snail" | "crab" | "frog" | "reptile" | "snake" | "fish" | "bird" | "raptor" | "mammal" | "predator";
export type Link = [name: string, kind: Critter];
/** Each chain runs from the plant that makes food to the animal at the top. Every animal really feeds on the link before it. */
export const FOOD_CHAINS: { level: number; links: Link[] }[] = [
  { level: 0, links: [["עשב", "plant"], ["ארנבת", "mammal"], ["שועל", "predator"]] },
  { level: 0, links: [["חיטה", "seed"], ["עכבר", "mammal"], ["ינשוף", "raptor"]] },
  { level: 0, links: [["פרח", "flower"], ["דבורה", "insect"], ["שרקרק", "bird"]] },
  { level: 0, links: [["עלי עץ", "plant"], ["ג׳ירפה", "mammal"], ["אריה", "predator"]] },
  { level: 0, links: [["עלה חסה", "plant"], ["חילזון", "snail"], ["קיפוד", "mammal"]] },
  { level: 0, links: [["אצות", "algae"], ["דג קטן", "fish"], ["שחף", "bird"]] },
  { level: 0, links: [["עשב", "plant"], ["זברה", "mammal"], ["אריה", "predator"]] },
  { level: 0, links: [["עלה", "plant"], ["זחל", "insect"], ["ציפור שיר", "bird"]] },
  { level: 0, links: [["זרעים", "seed"], ["יונה", "bird"], ["בז", "raptor"]] },
  { level: 0, links: [["עשב", "plant"], ["צבי", "mammal"], ["זאב", "predator"]] },
  { level: 0, links: [["דשא", "plant"], ["חגב", "insect"], ["צפרדע", "frog"]] },
  { level: 0, links: [["בלוטים", "seed"], ["חזיר בר", "mammal"], ["זאב", "predator"]] },
  { level: 0, links: [["אצות", "algae"], ["צב ים", "reptile"], ["כריש", "fish"]] },
  { level: 1, links: [["דשא", "plant"], ["חגב", "insect"], ["צפרדע", "frog"], ["נחש", "snake"]] },
  { level: 1, links: [["אצות", "algae"], ["דג קטן", "fish"], ["דג גדול", "fish"], ["כריש", "fish"]] },
  { level: 1, links: [["זרעים", "seed"], ["עכבר", "mammal"], ["נחש", "snake"], ["חיוויאי", "raptor"]] },
  { level: 1, links: [["עלה", "plant"], ["זחל", "insect"], ["ציפור שיר", "bird"], ["נץ", "raptor"]] },
  { level: 1, links: [["עשב", "plant"], ["חגב", "insect"], ["לטאה", "reptile"], ["בז", "raptor"]] },
  { level: 1, links: [["פרח", "flower"], ["פרפר", "insect"], ["עכביש", "spider"], ["ציפור שיר", "bird"]] },
  { level: 1, links: [["אצות", "algae"], ["ראשן", "frog"], ["דג", "fish"], ["אנפה", "bird"]] },
  { level: 1, links: [["זרעים", "seed"], ["נמלה", "insect"], ["לטאה", "reptile"], ["נחש", "snake"]] },
  { level: 1, links: [["עשב", "plant"], ["ארנבת", "mammal"], ["שועל", "predator"], ["עיט", "raptor"]] },
  { level: 1, links: [["אצות", "algae"], ["סרטן קטן", "crab"], ["דג", "fish"], ["שחף", "bird"]] },
  { level: 1, links: [["עלים", "plant"], ["חילזון", "snail"], ["קיפוד", "mammal"], ["אוח", "raptor"]] },
  { level: 1, links: [["פרח", "flower"], ["דבורה", "insect"], ["שרקרק", "bird"], ["נץ", "raptor"]] },
  { level: 1, links: [["דשא", "plant"], ["חגב", "insect"], ["ציפור שיר", "bird"], ["חתול בר", "predator"]] },
  { level: 2, links: [["דשא", "plant"], ["חגב", "insect"], ["לטאה", "reptile"], ["נחש", "snake"], ["חיוויאי", "raptor"]] },
  { level: 2, links: [["אצות", "algae"], ["סרטנים זעירים", "crab"], ["דג קטן", "fish"], ["דג גדול", "fish"], ["כריש", "fish"]] },
  { level: 2, links: [["עלה", "plant"], ["זחל", "insect"], ["עכביש", "spider"], ["ציפור שיר", "bird"], ["נץ", "raptor"]] },
  { level: 2, links: [["דשא", "plant"], ["חגב", "insect"], ["צפרדע", "frog"], ["נחש", "snake"], ["חיוויאי", "raptor"]] },
  { level: 2, links: [["זרעים", "seed"], ["נמלה", "insect"], ["לטאה", "reptile"], ["נחש", "snake"], ["עיט", "raptor"]] },
  { level: 2, links: [["פרח", "flower"], ["פרפר", "insect"], ["עכביש", "spider"], ["לטאה", "reptile"], ["בז", "raptor"]] },
  { level: 2, links: [["אצות", "algae"], ["ראשן", "frog"], ["דג", "fish"], ["נחש מים", "snake"], ["אנפה", "bird"]] },
  { level: 2, links: [["פרח", "flower"], ["דבורה", "insect"], ["עכביש", "spider"], ["ציפור שיר", "bird"], ["נץ", "raptor"]] },
  { level: 2, links: [["דשא", "plant"], ["חגב", "insect"], ["עכביש", "spider"], ["לטאה", "reptile"], ["נחש", "snake"]] },
  { level: 2, links: [["אצות", "algae"], ["סרטן קטן", "crab"], ["דג קטן", "fish"], ["דג גדול", "fish"], ["שקנאי", "bird"]] },
  { level: 2, links: [["עלים", "plant"], ["חילזון", "snail"], ["צפרדע", "frog"], ["נחש", "snake"], ["נמייה", "predator"]] },
  { level: 2, links: [["זרעים", "seed"], ["חיפושית", "insect"], ["ציפור שיר", "bird"], ["נחש", "snake"], ["חיוויאי", "raptor"]] },
  { level: 2, links: [["דשא", "plant"], ["זחל", "insect"], ["ציפור שיר", "bird"], ["נחש", "snake"], ["נמייה", "predator"]] },
];
export const chainsFor = (level: number) => FOOD_CHAINS.filter((c) => c.level === Math.min(level, 2));
/** A chain that starts with algae is in the water; every other chain is on land. */
export const inWater = (links: Link[]) => links[0][1] === "algae";
/** Creatures that do not belong: land animals for a water chain, sea animals for a land chain. */
export const LAND_DECOYS: Link[] = [["ארנבת", "mammal"], ["זברה", "mammal"], ["חגב", "insect"], ["ג׳ירפה", "mammal"], ["צבי", "mammal"]];
export const WATER_DECOYS: Link[] = [["כריש", "fish"], ["דג טונה", "fish"], ["סרטן ים", "crab"]];
/** Why the extra creature is wrong, in words that fit any creature name. */
export const decoyWhy = (r: { links: Link[]; decoy?: Link }) =>
  "לא " + (r.decoy?.[0] ?? "") + ": זה יצור " + (inWater(r.links) ? "מהיבשה, והשרשרת הזאת במים." : "מהים, והשרשרת הזאת ביבשה.");
/**
 * `cards` are indexes in the order the cards are dealt (never already in order). From the medium level one
 * card is a creature that does not belong to the chain: its index is `links.length`.
 */
export type ChainRound = { links: Link[]; cards: number[]; decoy?: Link };
function dealChain(level: number, links: Link[], rng: Rng): ChainRound {
  const decoy = level >= 1 ? pick(rng, inWater(links) ? LAND_DECOYS : WATER_DECOYS) : undefined;
  const all = links.map((_, i) => i).concat(decoy ? [links.length] : []);
  let cards = shuffle(rng, all);
  if (cards.every((v, i) => v === i)) cards = cards.reverse();
  return { links, cards, decoy };
}
/** A chain and the order its cards are dealt in. */
export function chainRound(level: number, rng: Rng, previous?: string): ChainRound {
  const pool = chainsFor(level);
  let c = pick(rng, pool);
  if (chainKey(c) === previous && pool.length > 1) c = pool[(pool.indexOf(c) + 1) % pool.length];
  return dealChain(level, c.links, rng);
}
/** The chains of one run, all different (there are more chains per level than rounds). */
export const chainRun = (level: number, rng: Rng, count: number): ChainRound[] =>
  shuffle(rng, chainsFor(level)).slice(0, count).map((c) => dealChain(level, c.links, rng));
export const chainKey = (r: { links: Link[] }) => r.links.map(([name]) => name).join(">");
/** True when the tapped link is the next one up the chain. */
export const isNextLink = (placed: number, tapped: number) => tapped === placed;
export const chainSeconds = (level: number) => [20, 26, 32][Math.min(level, 2)];

/* ---------- World map ---------- */
export type Region = { id: string; name: string; ocean: boolean; level: number; fact: string };
export const REGIONS: Region[] = [
  { id: "asia", name: "אסיה", ocean: false, level: 0, fact: "אסיה היא היבשת הגדולה ביותר בעולם." },
  { id: "africa", name: "אפריקה", ocean: false, level: 0, fact: "באפריקה נמצא מדבר סהרה הענקי." },
  { id: "europe", name: "אירופה", ocean: false, level: 0, fact: "באירופה נמצאות צרפת, איטליה וספרד." },
  { id: "namerica", name: "צפון אמריקה", ocean: false, level: 0, fact: "בצפון אמריקה נמצאות קנדה, ארצות הברית ומקסיקו." },
  { id: "samerica", name: "דרום אמריקה", ocean: false, level: 0, fact: "בדרום אמריקה זורם נהר האמזונס." },
  { id: "australia", name: "אוסטרליה ואוקיאניה", ocean: false, level: 0, fact: "באוסטרליה חיים קנגורו וקואלות." },
  { id: "antarctica", name: "אנטארקטיקה", ocean: false, level: 0, fact: "אנטארקטיקה מכוסה קרח, וחיים בה פינגווינים." },
  { id: "pacific", name: "האוקיינוס השקט", ocean: true, level: 1, fact: "האוקיינוס השקט הוא הגדול והעמוק ביותר." },
  { id: "atlantic", name: "האוקיינוס האטלנטי", ocean: true, level: 1, fact: "האוקיינוס האטלנטי מפריד בין אמריקה לאירופה ולאפריקה." },
  { id: "indian", name: "האוקיינוס ההודי", ocean: true, level: 1, fact: "האוקיינוס ההודי נמצא בין אפריקה לאוסטרליה." },
  { id: "arctic", name: "אוקיינוס הקרח הצפוני", ocean: true, level: 1, fact: "אוקיינוס הקרח הצפוני הוא הקטן ביותר, סביב הקוטב הצפוני." },
];
export const regionName = (id: string) => REGIONS.find((r) => r.id === id)?.name ?? id;
export const regionFact = (id: string) => REGIONS.find((r) => r.id === id)?.fact ?? "";

/** Clues for the hard level. Each points to exactly one continent or ocean. */
export const WORLD_CLUES: [string, string][] = [
  ["היבשת הגדולה ביותר בעולם", "asia"],
  ["היבשת שבה נמצאת ישראל", "asia"],
  ["כאן נמצא האוורסט, ההר הגבוה בעולם", "asia"],
  ["כאן נמצאת סין, והחומה הגדולה שלה", "asia"],
  ["כאן זורם הנילוס ונמצא מדבר סהרה", "africa"],
  ["כאן נמצאות הפירמידות של גיזה", "africa"],
  ["כאן חיות ג׳ירפות וזברות בסוואנה", "africa"],
  ["כאן נמצא מגדל אייפל בפריז", "europe"],
  ["היבשת שבה נמצאות איטליה, צרפת וספרד", "europe"],
  ["כאן נמצאים הרי הרוקי והאי גרינלנד", "namerica"],
  ["היבשת שבה נמצאות קנדה וארצות הברית", "namerica"],
  ["כאן זורם נהר האמזונס", "samerica"],
  ["היבשת שבה נמצאות ברזיל וארגנטינה", "samerica"],
  ["כאן חיים קנגורו בטבע", "australia"],
  ["היבשת הקרה ביותר, מכוסה בקרח", "antarctica"],
  ["האוקיינוס הגדול והעמוק ביותר", "pacific"],
  ["האוקיינוס שבו נמצאים איי הוואי", "pacific"],
  ["האוקיינוס שבין אירופה ואפריקה לבין אמריקה", "atlantic"],
  ["האוקיינוס שבין אפריקה לאוסטרליה, דרומית להודו", "indian"],
  ["האוקיינוס סביב הקוטב הצפוני", "arctic"],
];
export type WorldQuestion = { target: string; prompt: string };
export function worldQuestion(level: number, rng: Rng, previous?: string): WorldQuestion {
  for (;;) {
    let q: WorldQuestion;
    if (level >= 2) {
      const [clue, id] = pick(rng, WORLD_CLUES);
      q = { target: id, prompt: clue };
    } else {
      const r = pick(rng, REGIONS.filter((x) => x.level <= level && (level === 0 || x.ocean || rng() < 0.6)));
      q = { target: r.id, prompt: r.name };
    }
    if (q.prompt !== previous) return q;
  }
}
export const worldRounds = (level: number) => (level === 0 ? 7 : 10);
/**
 * The questions of one run, none twice. Easy: each continent once. Medium: all four oceans and six continents.
 * Hard: ten different clues, at most two about the same place.
 */
export function worldRun(level: number, rng: Rng): WorldQuestion[] {
  const n = worldRounds(level);
  if (level >= 2) {
    const out: WorldQuestion[] = [];
    for (const [prompt, target] of shuffle(rng, WORLD_CLUES)) if (out.length < n && out.filter((q) => q.target === target).length < 2) out.push({ target, prompt });
    return out;
  }
  const all = REGIONS.filter((r) => r.level <= level);
  const oceans = shuffle(rng, all.filter((r) => r.ocean)), lands = shuffle(rng, all.filter((r) => !r.ocean));
  return shuffle(rng, [...oceans, ...lands].slice(0, n)).map((r) => ({ target: r.id, prompt: r.name }));
}
export const regionsFor = (level: number) => REGIONS.filter((r) => r.level <= Math.min(level, 1));
export const worldSeconds = (level: number) => [12, 12, 14][Math.min(level, 2)];

/**
 * Equirectangular projection, stretched in height so the map fills a phone held upright:
 * 1 unit per degree of longitude, WORLD_K units per degree of latitude, from pole to pole.
 */
export const WORLD_W = 360;
export const WORLD_K = 1.9;
export const WORLD_TOP = 90;
export const WORLD_H = 342;
export const lonlat = (lon: number, lat: number) => ({ x: lon + 180, y: (WORLD_TOP - lat) * WORLD_K });
export const unproject = (x: number, y: number) => ({ lon: x - 180, lat: WORLD_TOP - y / WORLD_K });

type Ring = [number, number][];
export function inRing(ring: Ring, lon: number, lat: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** Everything west of a line that runs down the middle of the Americas: that water is the Pacific. */
const WEST_OF_AMERICAS: Ring = [
  [-100, 90], [-100, 30], [-98, 19], [-90, 15.5], [-85, 11.5], [-81, 8.6], [-77, 7.5], [-74, 0], [-70, -30], [-70, -52], [-68, -56], [-68, -90], [-180, -90], [-180, 90],
];
/**
 * The ocean a point of open water belongs to, with the usual borders: 20°E south of Africa, 147°E south of
 * Australia, Cape Horn, the Arctic Circle. Inland seas (the Mediterranean) are no ocean: null.
 */
export function oceanAt(lon: number, lat: number): string | null {
  if (lat >= 66) return "arctic";
  if (lon > -5.5 && lon < 42 && lat > 30 && lat < 47) return null;
  if (inRing(WEST_OF_AMERICAS, lon, lat)) return "pacific";
  if (lon < (lat >= 30 ? 45 : 20)) return "atlantic";
  const east = lat > -10 ? 104 : lat > -25 ? 131 : 147;
  if (lon < east) return lat < 31 ? "indian" : null;
  return "pacific";
}
/** The continent whose outline contains the point, if any. */
export function landAt(lon: number, lat: number): string | null {
  for (const [id, rings] of Object.entries(LANDS)) if (rings.some((r) => inRing(r, lon, lat))) return id;
  return null;
}

/** A finger's margin around drawn land, in map units (about as many pixels on a phone). */
export const LAND_MARGIN = 6;
const segmentDistance = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
/** The continent whose drawn land is nearest to a map point, when the point is on it or within `margin` map units of its coast. */
export function landNear(x: number, y: number, margin = LAND_MARGIN): string | null {
  let best: string | null = null, bestD = margin;
  const { lon, lat } = unproject(x, y);
  for (const [id, rings] of Object.entries(LANDS))
    for (const ring of rings) {
      if (inRing(ring, lon, lat)) return id;
      for (let i = 0; i < ring.length; i++) {
        const a = lonlat(ring[i][0], ring[i][1]), b = lonlat(ring[(i + 1) % ring.length][0], ring[(i + 1) % ring.length][1]);
        const d = segmentDistance(x, y, a.x, a.y, b.x, b.y);
        if (d <= bestD) { bestD = d; best = id; }
      }
    }
  return best;
}
export const isOcean = (id: string) => REGIONS.some((r) => r.id === id && r.ocean);
/**
 * What a tap at a map point means. Land is its continent. Water just off a coast still counts for that
 * continent, but only while a continent is asked: when an ocean is asked, water is always an ocean (or an
 * inland sea, which is nothing), never a continent. Without oceans in the level, open water is nothing.
 */
export function worldTap(x: number, y: number, level: number, oceanAsked: boolean): string | null {
  const { lon, lat } = unproject(x, y);
  const land = landAt(lon, lat);
  if (land) return land;
  const sea = level >= 1 ? oceanAt(lon, lat) : null;
  return oceanAsked ? sea : landNear(x, y) ?? sea;
}

/** Very rough outlines in [longitude, latitude]. Positions and shapes are approximate. */
export const LANDS: Record<string, [number, number][][]> = {
  namerica: [
    [[-168, 66], [-162, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 60], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 30], [-80, 25], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-91, 19], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-80, 7], [-86, 11], [-95, 16], [-105, 20], [-110, 24], [-115, 30], [-118, 34], [-124, 40], [-124, 48], [-132, 56], [-140, 60], [-152, 60], [-165, 60]],
    [[-55, 60], [-43, 60], [-20, 70], [-18, 80], [-40, 83], [-65, 80], [-72, 77], [-55, 70]],
  ],
  samerica: [[[-78, 8], [-72, 12], [-62, 10], [-50, 0], [-35, -5], [-38, -15], [-48, -26], [-58, -38], [-65, -45], [-68, -55], [-74, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0]]],
  europe: [
    [[60, 69], [60, 50], [50, 47], [45, 42], [40, 41], [29, 41], [26, 41], [23, 40], [22, 37], [20, 40], [16, 38], [18, 40], [12, 44], [8, 44], [3, 43], [-1, 37], [-6, 36], [-10, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [8, 57], [11, 56], [5, 58], [5, 62], [15, 69], [25, 71], [40, 67]],
    [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 56], [-3, 54], [-5, 52]],
    [[-24, 64], [-14, 64], [-14, 66], [-22, 66]],
  ],
  asia: [
    [[60, 69], [70, 73], [80, 73], [100, 77], [112, 74], [130, 71], [150, 71], [170, 70], [180, 66], [178, 62], [163, 60], [157, 51], [156, 57], [143, 59], [137, 54], [141, 48], [135, 43], [129, 41], [129, 35], [126, 35], [125, 39], [121, 40], [122, 37], [119, 35], [122, 30], [120, 24], [114, 22], [109, 21], [106, 18], [109, 12], [105, 9], [100, 13], [100, 8], [104, 1], [100, 3], [98, 8], [98, 16], [94, 17], [92, 22], [88, 22], [85, 20], [80, 15], [78, 8], [76, 10], [73, 18], [72, 21], [67, 25], [61, 25], [57, 26], [56, 24], [59, 22], [55, 17], [52, 16], [45, 13], [43, 13], [39, 21], [35, 28], [35, 29.5], [34.3, 27.8], [32.6, 30], [32.5, 31], [34.5, 31.5], [35, 33], [36, 36], [30, 36.5], [27, 37], [26, 40], [29, 41], [40, 41], [45, 42], [50, 47], [60, 50]],
    [[130, 31], [135, 34], [140, 35], [142, 39], [141, 45], [139, 42], [136, 36], [131, 34]],
    [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]],
    [[95, 5], [106, -6], [103, -5], [98, 1]],
  ],
  africa: [[[-17, 21], [-16, 28], [-10, 30], [-6, 36], [10, 37], [11, 33], [20, 30], [20, 32], [30, 31], [32.4, 31], [32.4, 30], [33, 28], [36, 22], [39, 16], [43, 12], [51, 12], [51, 10], [48, 5], [40, -3], [39, -8], [40, -15], [35, -23], [32, -28], [27, -34], [20, -35], [18, -33], [15, -27], [12, -17], [13, -12], [12, -5], [9, -1], [10, 3], [8, 4.5], [5, 6], [-2, 5], [-8, 4.5], [-13, 8], [-17, 14]], [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]]],
  australia: [
    [[114, -22], [114, -34], [118, -35], [124, -33], [131, -31], [135, -35], [138, -35], [141, -38], [147, -38], [150, -37], [153, -31], [153, -25], [146, -19], [142, -11], [141, -17], [136, -15], [136, -12], [131, -11], [126, -14], [122, -17]],
    [[145, -41], [148, -41], [147, -43.5]],
    [[131, -1], [141, -3], [150, -10], [143, -9], [138, -8]],
    [[172, -34], [178, -38], [175, -42], [170, -46], [166, -46], [172, -41], [174, -37]],
  ],
  antarctica: [[[-180, -66], [-150, -75], [-100, -73], [-75, -72], [-65, -66], [-58, -63], [-60, -75], [-30, -76], [0, -70], [30, -69], [60, -67], [90, -66], [130, -66], [160, -70], [180, -66], [180, -66], [180, -90], [-180, -90]]],
};
/** Tap targets for the oceans: [longitude, latitude]. The Pacific shows on both edges of the map. */
export const OCEAN_SPOTS: Record<string, [number, number][]> = {
  pacific: [[-140, 5], [165, 15]],
  atlantic: [[-40, 28], [-12, -25]],
  indian: [[78, -20]],
  arctic: [[0, 80], [150, 80]],
};
