// Hebrew and Arabic lines are laid out from right to left, and a browser or a PDF then places the
// parts of an equation in that order too: 4 × 3 = 12 is shown as 12 = 3 × 4, and (1, 2) as (2 ,1).
// isolateMath() wraps each complete expression in a left-to-right isolate so it reads as written.
const NUMBER = String.raw`\d+(?:[.,:/]\d+)*(?:[%°]|[⁰¹²³⁴-⁹⁻ⁿ]+)?`;
const LETTER = "a-zA-Zπθαβγλμσρφωε∆Δ∂";
const NAME = `(?:sin|cos|tan|log|ln|max|min|len|gcd)(?![${LETTER}])|[${LETTER}][${LETTER}\\d₀-₉⁰¹²³⁴-⁹⁻ⁿ′']{0,3}(?![\\p{L}\\d])`;
// |x − 2| but not the bars of a table row, which have spaces inside them.
const ABSOLUTE = String.raw`\|(?![ \t|])[^|\n\p{Script=Hebrew}\p{Script=Arabic}]{1,40}(?<![ \t])\|`;
// An ordered pair, alone or inside a rule such as (x, y) → (−y, x).
const POINT = `\\([ ]?[−-]?(?:${NUMBER}|${NAME})(?:,[ ]?[−-]?(?:${NUMBER}|${NAME})){1,2}[ ]?\\)`;
const VALUE = `(?:${ABSOLUTE}|[$€₪]?${NUMBER}(?:[${LETTER}][${LETTER}\\d₀-₉⁰¹²³⁴-⁹⁻ⁿ]{0,3}(?![\\p{L}\\d]))?(?:[ ]?₪)?|${NAME}|□|_{2,})`;
const TERM = `(?:${POINT}|[(\\[]*[−-]?√?[(\\[]*${VALUE}[)\\]]*[⁰¹²³⁴-⁹⁻ⁿ]*%?)`;
const OPERATOR = String.raw`[ \t]*[+−×÷*·=<>≤≥≠≈±→^][ \t]*|[ \t]+[:/&|-][ \t]+|[/-]`;
const EXPRESSION = `${TERM}(?:(?:${OPERATOR}|(?=√|\\())${TERM})*(?:[ \\t]*=(?:[ \\t]*\\?)?)?`;
// Three or more numbers separated by ", " are an ordered list. A thousands separator has no space.
const LIST = String.raw`(?<![\d.,/−-])[−-]?\d+(?:,[ \t]+[−-]?\d+){2,}(?![\d/]|[.,]\d)`;
// A pair of worked expressions such as ((1 + 5) : 2, (7 + 1) : 2).
const INNER = String.raw`[^()\n\p{Script=Hebrew}\p{Script=Arabic}]*`;
const SIDE = INNER + "(?:\\(" + INNER + "\\)" + INNER + "){0,3}";
const PAIR = String.raw`(?!${POINT})\((?=[^\n\p{Script=Hebrew}\p{Script=Arabic}]*[+−×=:])${SIDE},[ ]${SIDE}\)`;
// A call or an index such as len(x.split(',')) or x[:3]: Latin text with brackets, up to the next Hebrew
// word. A function of one letter, f(x) = x², is an ordinary expression.
const CODE = String.raw`(?<![\p{L}\d_])(?![a-zA-Z]\()[a-zA-Z_][\w.]*(?:\([^\p{Script=Hebrew}\p{Script=Arabic}\n()]*(?:\([^\p{Script=Hebrew}\p{Script=Arabic}\n()]*\)[^\p{Script=Hebrew}\p{Script=Arabic}\n()]*)*\)|\[[^\p{Script=Hebrew}\p{Script=Arabic}\n\]]*\])(?:[\w.()[\]]*(?:[=!<>]=|\/\/|\*\*|[+\-*%<>])[\w.'"()[\]]+)*`;
// A spreadsheet formula such as =B2+$E$1.
const FORMULA = String.raw`(?<![a-zA-Z\d)\]][ ]?)=(?=[A-Z$(]*\$?[A-Z]{1,8}\$?[\d(])[A-Z$\d+\-*/().:;,]*[A-Z\d)]`;
const MATH = new RegExp(`${FORMULA}|${PAIR}|${LIST}|${CODE}|(?<!\\p{L}['′׳])(?<![\\p{L}\\p{M}\\d_.,/₪$€])${EXPRESSION}(?![\\p{L}\\d_])`, "gu");
// An English example inside a Hebrew line, with its own question mark, full stop or blank: ״Where is the
// cat?״ or She ___ to school. Without an isolate the mark or the blank jumps to the other end.
const OTHER = String.raw`\n"“”״«»\u2066\u2069\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Cyrillic}`;
const QUOTED = `(?<=["“”״«])(?=[^${OTHER}]*[a-zA-Z])[^\\s${OTHER}](?:[^${OTHER}]*[^\\s${OTHER}])?(?=["“”״»])`;
const WORD = "(?:[a-zA-Z][a-zA-Z'’,-]*|_{2,},?)";
const SENTENCE = `(?<![\\p{L}\\d_])(?:[A-Z][a-zA-Z'’,]*(?:[ ]${WORD}){1,20}[?!]|(?=[a-zA-Z'’, -]*__)${WORD}(?:[ ]${WORD}){1,20}[?!.]?)`;
// A lone English ending, as in: עונים עם 's.
const ENDING = String.raw`(?<=[ \t(])['’](?:s|re|ve|ll|d|m|t)(?![\p{L}\d_])`;
const ENGLISH = new RegExp(`${QUOTED}|${SENTENCE}|${ENDING}`, "gu");
// Older lessons were saved with isolates around parts of an equation, which scramble it.
const SAVED_ISOLATE = new RegExp(`\\u2066([\\d\\s+−×÷*·=<>≤≥≠≈±→^:/.,()%□?√₪${LETTER}-]*)\\u2069`, "gu");

/** The part of an expression whose brackets are balanced, with what was cut off on each side. */
function balanced(text: string): [string, string, string] {
  let start = 0, end = text.length;
  for (;;) {
    const open: number[] = [];
    let extra = -1;
    for (let i = start; i < end; i++) {
      if ("([".includes(text[i])) open.push(i);
      else if (")]".includes(text[i]) && open.pop() === undefined) { extra = i; break; }
    }
    if (extra === end - 1) end--;
    else if (extra < 0 && open.length && open[0] === start) start++;
    else return [text.slice(0, start), text.slice(start, end), text.slice(end)];
  }
}

/** Ranges, dates, times and separators read correctly from right to left and stay as they are. */
function isMath(text: string) {
  if (/^\(/.test(text) && /,/.test(text) && !/=/.test(text)) return true;
  if (/^[−-]?\d+(?:,[ \t]+[−-]?\d+){2,}$/.test(text)) return true;
  if (/^(?:[−-]\d|=[A-Z$(])/.test(text)) return true;
  if (/^[a-zA-Z_][\w.]*[([]/.test(text)) return true;
  if (/[+−×÷*=<>≤≥≠≈±→^√|]/.test(text)) return true;
  if (/[ \t]\/[ \t]/.test(text)) return /[()°]/.test(text) || new RegExp(`[${LETTER}]`).test(text);
  if (/[ \t]:[ \t]/.test(text)) return true;
  if (/·/.test(text)) return /\d·\d/.test(text);
  if (/[ \t]-[ \t]/.test(text)) return !/:|\d\.\d+\.\d|\b(?:19|20)\d\d\b/.test(text);
  return new RegExp(`\\d[/-][${LETTER}]|[${LETTER}][/-]\\d`).test(text) && /\//.test(text);
}

/** Sets the direction of equations, code and English examples. A short equation also stays on one line. */
export function isolateMath(text: string) {
  return text
    .replace(/\u2066[^\u2069]*\u2069/gu, (saved) => saved.replace(/\u00a0/gu, " "))
    .replace(SAVED_ISOLATE, "$1")
    .replace(ENGLISH, (example) => "\u2066" + example + "\u2069")
    .split(/(\u2066[^\u2069]*\u2069)/u)
    .map((part, i) => (i % 2 ? part : part.replace(MATH, (match) => {
      const [before, expression, after] = balanced(match);
      return isMath(expression) ? before + "\u2066" + (expression.length <= 16 ? expression.replace(/ /gu, "\u00a0") : expression) + "\u2069" + after : match;
    })))
    .join("");
}
