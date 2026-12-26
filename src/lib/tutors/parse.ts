import { CITIES, CITY_ALIASES } from "./cities";
import { GRADE_KEYS, GRADE_LETTERS, LIMITS, PLACE_KEYS, SUBJECT_KEYS, TEACH_LANG_KEYS, type Grade, type Place, type Subject, type TeachLang, type TutorAdData } from "./options";

/**
 * Reads a tutor's existing ad with fixed word lists (no AI service) so the form can be
 * pre-filled. The tutor always checks the result before sending. Runs in the browser.
 */

/** One spelling for quotes, dashes, digits and "קרית". */
export function normalize(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/["“”„]/g, "״")
    .replace(/['’‘`]/g, "׳")
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/קרית/g, "קריית")
    .replace(/[^\S\n]+/g, " ");
}

const URL_RE = /(?:https?:\/\/|www\.)\S+|(?<![\p{L}\p{N}@])[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.(?:com|net|org|info|co|io|me|il|ru|fr|link|site|online|app|ly)(?:\/\S*)?(?![\p{L}\p{N}])/giu;
const MAIL_RE = /[^\s@]+\s?@\s?[^\s@]+\.[^\s@]+|(?<!\S)@[\w.]{3,}/gu;
const PHONE_RE = /(?<!\d)(?:\+?972|0)[\s().-]*\d(?:[\s().-]*\d){6,9}(?!\d)|(?<!\d)1[\s-]?[78]00(?:[\s-]*\d){6}(?!\d)|\*\d{4}(?!\d)|(?<!\d)\d{7,}(?!\d)/g;

/** True when a text holds a link, an e-mail, a handle or a phone number. */
export function hasContact(text: string) {
  const s = normalize(text);
  return [URL_RE, MAIL_RE, PHONE_RE].some((re) => s.search(re) >= 0);
}
export function stripContact(text: string) {
  return [MAIL_RE, URL_RE, PHONE_RE].reduce((s, re) => s.replace(re, ""), normalize(text));
}

/** The language a text is written in, by script: decides who can review it. */
export function scriptOf(text: string): "he" | "ar" | "ru" | "latin" {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const scores = { he: count(/[א-ת]/g), ar: count(/[ء-ي]/g), ru: count(/[а-яё]/gi), latin: count(/[a-zà-ÿ]/gi) };
  return (Object.keys(scores) as (keyof typeof scores)[]).reduce((a, b) => (scores[b] > scores[a] ? b : a));
}

const letter = "[\\p{L}\\p{N}]";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word match that allows Hebrew and Arabic one-letter prefixes (ב, ל, ה, ו…) and Russian case endings. */
function wordRe(word: string) {
  const w = esc(normalize(word)).replace(/[- ]/g, "[- ]?");
  if (/[א-ת]/.test(word)) return new RegExp(`(?<!${letter})ו?[בלמהש]{0,2}${w}(?!${letter})`, "u");
  if (/[ء-ي]/.test(word)) return new RegExp(`(?<!${letter})[وبلف]{0,2}${w}(?!${letter})`, "u");
  if (/[а-яё]/i.test(word)) return new RegExp(`(?<!${letter})${w.replace(/[аяьйоеиы]$/i, "")}[а-яё]{0,3}(?!${letter})`, "iu");
  return new RegExp(`(?<!${letter})${w}(?!${letter})`, "iu");
}
const PLACE_NAMES = [...CITIES.flatMap((c) => c.map((name) => [name, c[0]] as const)), ...Object.entries(CITY_ALIASES)]
  .sort((a, b) => b[0].length - a[0].length)
  .map(([name, city]) => ({ city, re: wordRe(name), exact: normalize(name).toLowerCase().replace(/[- ׳]/g, "") }));

export function findCity(text: string): string {
  const s = normalize(text);
  return PLACE_NAMES.find((p) => p.re.test(s))?.city ?? "";
}
/** Stored value for what was typed in the city field: a listed name in any language, or the text itself. */
export function canonicalCity(typed: string): string {
  const s = normalize(typed).trim();
  const key = s.toLowerCase().replace(/[- ׳]/g, "");
  return PLACE_NAMES.find((p) => p.exact === key)?.city ?? s;
}

const SUBJECT_WORDS: Record<Subject, RegExp> = {
  "first-grade": /הכנה ל?-?כיתה א|מוכנות לכיתה א|לקראת כיתה א|עולים לכיתה א|подготовк\S* к (?:школе|1|перв)|school readiness|first[- ]grade prep|prepar\S* for (?:first|1st) grade|التحضير للصف الأول|تحضير للصف الأول|préparation au cp/iu,
  reading: /קריאה|הקניית|чтени|reading|القراءة|قراءة|lecture/iu,
  math: /מתמטיקה|סטטיסטיקה|חשבון|מתימטיקה|математик|арифметик|math|رياضيات|حساب|mathématiques/iu,
  hebrew: /לשון|(?:שיעורי|מורה ל|הוראת) ?עברית|иврит|hebrew (?:lessons|teacher|tutor)|اللغة العبرية|عبري/iu,
  "hebrew-new": /עברית לעולים|אולפן|ульпан|ulpan|иврит для (?:репатриант|олим)/iu,
  english: /אנגלית|английск|english|الإنجليزية|انجليزي|إنجليزي|anglais/iu,
  arabic: /(?:שיעורי|מורה ל|הוראת) ?ערבית|арабск|arabic|اللغة العربية/iu,
  russian: /(?:שיעורי|מורה ל|הוראת) ?רוסית|русск\S+ язык|russian (?:lessons|teacher|tutor)|اللغة الروسية/iu,
  french: /(?:שיעורי|מורה ל|הוראת) ?צרפתית|французск|french (?:lessons|teacher|tutor)|الفرنسية|cours de français/iu,
  spanish: /(?:שיעורי|מורה ל|הוראת) ?ספרדית|испанск|spanish (?:lessons|teacher|tutor)|الإسبانية|cours d'espagnol/iu,
  science: /מדעים|естествознани|science|علوم/iu,
  physics: /פיזיקה|физик|physics|فيزياء|physique/iu,
  chemistry: /כימיה|хими|chemistry|كيمياء|chimie/iu,
  biology: /ביולוגיה|биологи|biology|بيولوجيا|أحياء|biologie/iu,
  history: /היסטוריה|אזרחות|истори|history|تاريخ|مدنيات|histoire/iu,
  literature: /ספרות|תנ״?ך|литератур|literature|أدب/iu,
  economics: /כלכלה|חשבונאות|הנהלת חשבונות|מימון|שוק ההון|экономик|бухгалт|economics|accounting|اقتصاد|محاسبة|économie/iu,
  computers: /מחשבים|מדעי המחשב|פוטושופ|סקצ׳אפ|אקסל|תלת מימד|תכנות|программирован|информатик|programming|coding|computer science|برمجة|حاسوب|informatique/iu,
  psychometric: /פסיכומטרי|психометр|psychometric|بسيخومتري/iu,
  "special-ed": /הוראה מתקנת|לקויות למידה|קשיי למידה|коррекцион|learning disabilit|remedial|تعليم مصحح|عسر تعلم/iu,
  homework: /שיעורי בית|שיעורי הבית|домашн\S+ задани|homework|واجبات|devoirs/iu,
  music: /מוזיקה|מוסיקה|פסנתר|גיטרה|גיטרות|אורגן|אורגנית|קלידים|חליל|חלילית|כינור|ויולה|צ׳לו|קלרינט|סקסופון|אקורדיון|מפוחית|חצוצרה|טרומבון|תופים|מתופ|יוקללי|מנדולינה|נבל|פיתוח קול|שירה(?! עברית)|סולפג|קריאת תווים|הלחנה|נגינה|הפקה אלקטרונית|מורה לעוד(?!\p{L})|музык|фортепиано|piano|guitar|music|موسيقى/iu,
};
export function findSubjects(text: string): Subject[] {
  const s = normalize(text);
  return SUBJECT_KEYS.filter((k) => SUBJECT_WORDS[k].test(s));
}

const LANGUAGE_CELL: Record<string, Subject> = { עברית: "hebrew", ערבית: "arabic", רוסית: "russian", צרפתית: "french", ספרדית: "spanish" };
/** A list cell: here the bare name of a language means that the tutor teaches it. */
export function subjectsFromList(cell: string): Subject[] {
  const found = new Set(findSubjects(cell));
  for (const part of normalize(cell).split(/[;,\n/]/)) if (Object.hasOwn(LANGUAGE_CELL, part.trim())) found.add(LANGUAGE_CELL[part.trim()]);
  return SUBJECT_KEYS.filter((k) => found.has(k));
}

const L = "(י[אב]|[א-י])";
const LETTER_INDEX = Object.fromEntries(GRADE_LETTERS.map((g, i) => [g, i + 1])) as Record<string, number>;
const range = (from: number, to: number) => {
  const [a, b] = from <= to ? [from, to] : [to, from];
  return a < 1 || b > 12 ? [] : Array.from({ length: b - a + 1 }, (_, i) => String(a + i) as Grade);
};
const ordered = (found: Set<Grade>) => GRADE_KEYS.filter((g) => found.has(g));

export function findGrades(text: string): Grade[] {
  const s = normalize(text).replace(/״/g, "");
  const found = new Set<Grade>();
  const add = (list: Grade[]) => list.forEach((g) => found.add(g));
  // "Preparation for first grade" is about the kindergarten year, not about grade 1.
  const rest = s.replace(/(?:הכנה|מוכנות|לקראת|עולים)[^.\n]{0,12}כיתה א׳?(?![\p{L}])/gu, () => (add(["k"]), " "));
  for (const m of rest.matchAll(new RegExp(`כית(?:ה|ות)\\s*${L}׳?(?!\\p{L})(?:\\s*(?:-|עד)\\s*(?:כיתה\\s*)?${L}׳?(?!\\p{L}))?`, "gu")))
    add(range(LETTER_INDEX[m[1]], LETTER_INDEX[m[2] ?? m[1]]));
  for (const m of rest.matchAll(/(?:grades?|класс(?:ы|ов|а)?|الصف(?:وف)?|classes?)\s*(\d{1,2})(?:\s*(?:-|to|до|إلى)\s*(\d{1,2}))?/giu)) add(range(+m[1], +(m[2] ?? m[1])));
  for (const m of rest.matchAll(/(?<!\d)(\d{1,2})(?:\s*-\s*(\d{1,2}))?(?:-?(?:й|го|м))?\s*класс/giu)) add(range(+m[1], +(m[2] ?? m[1])));
  if (/יסודי|начальн\S+ школ|elementary|primary school|الابتدائي/iu.test(rest)) add(range(1, 6));
  if (/חטיב(?:ה|ת)|חטב|middle school|junior high|средн\S+ школ|الإعدادي/iu.test(rest)) add(range(7, 9));
  if (/תיכון|בגרות|בגרויות|high school|bagrut|багрут|старш\S+ класс|الثانوي|بجروت/iu.test(rest)) add(range(10, 12));
  if (/גן חובה|טרום א׳?(?!\p{L})|подготовишк|pre-?k|روضة إلزامية/iu.test(rest)) add(["k"]);
  if (/גני ילדים|גן ילדים|גילאי (?:גן|3)|детск\S+ сад|дошкольник|preschool|kindergarten|روضة|رياض الأطفال/iu.test(rest)) add(["kg"]);
  if (/סטודנטים|אקדמי(?:ה|ת)|מבוגרים|взрослы|студент|adults|students at university|طلاب جامع|للكبار|adultes/iu.test(rest)) add(["adult"]);
  return ordered(found);
}
/** A list cell such as "גן חובה; א; ב" or "א-ו". */
export function gradesFromList(cell: string): Grade[] {
  const found = new Set<Grade>();
  for (const part of normalize(cell).split(/[;,\n/]/)) {
    const p = part.replace(/כית(?:ה|ות)/g, "").replace(/[׳״]/g, "").trim();
    const m = new RegExp(`^${L}(?:\\s*(?:-|עד)\\s*${L})?$`, "u").exec(p) ?? /^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/.exec(p);
    const n = (v: string) => LETTER_INDEX[v] ?? Number(v);
    if (p === "גן") { found.add("kg"); found.add("k"); continue; }
    (m ? range(n(m[1]), n(m[2] ?? m[1])) : findGrades(part)).forEach((g) => found.add(g));
  }
  return ordered(found);
}

const PLACE_WORDS: Record<Place, RegExp> = {
  home: /אצל המורה|אצלי|בית המורה|בביתי|בקליניקה|у меня|у учителя|at my (?:place|home)|teacher's home|عندي|في بيت المعلم|chez moi/iu,
  visit: /אצל התלמיד|בית התלמיד|מגיע(?:ה|ים)? (?:עד |אל)|עד הבית|בבית הלקוח|у ученика|выезд|приезжаю|at your (?:place|home)|student's home|في بيت الطالب|أصل إلى|chez vous|à domicile/iu,
  online: /זום|אונליין|און ליין|מקוון|מרחוק|zoom|онлайн|online|remote|زوم|أونلاين|عن بعد|en ligne|зум/iu,
};
export const findPlaces = (text: string): Place[] => {
  const s = normalize(text).replace(/׳s/g, "'s");
  return PLACE_KEYS.filter((k) => PLACE_WORDS[k].test(s));
};

const LANG_WORDS: Record<TeachLang, RegExp> = {
  he: /עברית|иврит|hebrew|عبري|hébreu/iu,
  ar: /ערבית|арабск|arabic|عربي/iu,
  en: /אנגלית|английск|english|انجليزي|إنجليزي|anglais/iu,
  ru: /רוסית|русск|russian|روسي|russe/iu,
  fr: /צרפתית|французск|french|فرنسي|français/iu,
  am: /אמהרית|амхарск|amharic|أمهري/iu,
  es: /ספרדית|испанск|spanish|إسباني|español/iu,
  uk: /אוקראינית|украинск|ukrainian|أوكراني/iu,
};
/** Languages named in a list cell. */
export const langsFromList = (cell: string): TeachLang[] => TEACH_LANG_KEYS.filter((k) => LANG_WORDS[k].test(cell));

/** The price per hour, only when a currency or the word "price" stands next to it. */
export function findPrice(text: string): [number, number] | null {
  const s = normalize(text);
  const n = "(\\d{2,4})(?:\\s*-\\s*(\\d{2,4}))?";
  const m =
    new RegExp(n + "\\s*(?:ש״?ח|₪|שקל|шек|nis|ils|shekel|شيكل|شيقل|شاقل)", "iu").exec(s) ??
    new RegExp("₪\\s*" + n, "u").exec(s) ??
    new RegExp("(?:מחיר|עלות|цена|price|السعر|prix)[^\\d\\n]{0,15}" + n, "iu").exec(s);
  return m ? clampPrice(+m[1], +(m[2] ?? m[1])) : null;
}
function clampPrice(a: number, b: number): [number, number] | null {
  const [min, max] = a <= b ? [a, b] : [b, a];
  return min >= LIMITS.price[0] && max <= LIMITS.price[1] ? [min, max] : null;
}
/** A price cell: "120", "100-150" or empty / words for "by talk"; undefined when it cannot be read. */
export function priceFromCell(cell: string): [number, number] | null | undefined {
  const s = normalize(cell).trim();
  if (!s || !/\d/.test(s)) return null;
  const m = /(\d{2,4})(?:\s*-\s*(\d{2,4}))?/.exec(s);
  return (m && clampPrice(+m[1], +(m[2] ?? m[1]))) || undefined;
}

/** Everything that can be read from a pasted ad. The name is never guessed. */
export function parseAd(text: string): Omit<TutorAdData, "name"> {
  const price = findPrice(text);
  const script = scriptOf(text);
  const langs = new Set<TeachLang>(script === "latin" ? (/[éèêçà]/i.test(text) ? ["fr"] : ["en"]) : [script]);
  // Other languages only when the ad says they are spoken, so "teaches English" is not read as "teaches in English".
  const spoken = /(?:דובר(?:ת|י)?|שפות|בשפות|говорю|языки|speak\S*|languages?|أتحدث|لغات|parle)[^.\n]{0,60}/giu;
  for (const m of normalize(text).matchAll(spoken)) langsFromList(m[0]).forEach((l) => langs.add(l));
  const description = stripContact(text)
    .replace(/(?:טל(?:פון)?|נייד|וואטסאפ|whatsapp|тел(?:ефон)?|phone|tel|هاتف|واتساب|מייל|אימייל|e-?mail|почта)\s*[.:]*\s*(?=$|\n|[,.;])/gimu, "")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/ {2,}/g, " ").trim()
    .slice(0, LIMITS.description[1]);
  return {
    subjects: findSubjects(text).slice(0, LIMITS.subjects),
    grades: findGrades(text),
    city: findCity(text),
    places: findPlaces(text),
    langs: TEACH_LANG_KEYS.filter((l) => langs.has(l)),
    priceMin: price?.[0] ?? null,
    priceMax: price?.[1] ?? null,
    description,
  };
}

/** "+9725…" for an Israeli number in any usual spelling; undefined for anything else. */
export function israeliPhone(text: string): string | undefined {
  const m = /^(?:\+?972|0)0?([23489]\d{7}|[57]\d{8})$/.exec(normalize(text).replace(/[\s().-]/g, ""));
  return m ? "+972" + m[1] : undefined;
}
export const isMobile = (phone: string) => /^\+9725/.test(phone);
