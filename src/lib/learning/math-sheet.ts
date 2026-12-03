import { supportsSheet } from "./catalog";
export type MathRow = { prompt: string; answer: number; why: string };
export function buildSheet(
  slug: string,
  seed: number,
  count: number,
  level: number,
): MathRow[] {
  if (
    !supportsSheet(slug) ||
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 0xffffffff ||
    !Number.isInteger(count) ||
    count < 3 ||
    count > 8 ||
    ![1, 2, 3].includes(level)
  )
    throw new Error("Invalid worksheet options");
  let state = seed >>> 0;
  function choose(min: number, max: number) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + Math.floor((state / 4294967296) * (max - min + 1));
  }
  const rows: MathRow[] = [],
    seen = new Set<string>();
  while (rows.length < count) {
    const a = choose(2, 7 + 5 * level),
      b = choose(2, 5 + level * 2),
      c = choose(1, 8 * level);
    let prompt: string, answer: number, why: string;
    switch (slug) {
      case "number-bonds": {
        const total = [10, 20, 100][level - 1],
          part = choose(1, total - 1);
        prompt = "בסל " + part + " אבנים. כמה חסרות כדי להגיע ל־" + total + "?";
        answer = total - part;
        why = total + " − " + part + " = " + answer;
        break;
      }
      case "linear-equations":
        prompt = "פתרו: " + b + "x + " + c + " = " + (a * b + c);
        answer = a;
        why = "מחסרים " + c + " ומחלקים ב־" + b + ".";
        break;
      case "triangle-area":
        prompt =
          "בסיס המשולש " +
          a * 2 +
          " ס״מ והגובה אליו " +
          b +
          " ס״מ. מה השטח בסמ״ר?";
        answer = a * b;
        why = "מכפילים בסיס בגובה ומחלקים בשתיים.";
        break;
      case "average-speed":
        prompt =
          "דרך של " +
          a * b +
          " ק״מ נמשכה " +
          b +
          " שעות כולל העצירות. מה המהירות הממוצעת בקמ״ש?";
        answer = a;
        why = "מחלקים את מלוא הדרך בזמן הכולל.";
        break;
      case "map-scale":
        prompt =
          "כל ס״מ במפה מייצג " +
          b +
          " ק״מ. קטע באורך " +
          a +
          " ס״מ מייצג כמה ק״מ?";
        answer = a * b;
        why = "כופלים את מספר הסנטימטרים במרחק המיוצג בכל סנטימטר.";
        break;
      case "coding-loops":
        prompt =
          "מונה מתחיל ב־" +
          c +
          ". מוסיפים " +
          b +
          " בכל אחד מ־" +
          a +
          " סיבובים. מה ערכו בסוף?";
        answer = c + a * b;
        why = "לערך ההתחלתי מוסיפים את מכפלת מספר הסיבובים בתוספת.";
        break;
      case "weekly-budget":
        prompt =
          "יש " +
          (a * b + c) +
          " שקלים. קונים " +
          a +
          " פריטים ב־" +
          b +
          " שקלים כל אחד. כמה שקלים נותרו?";
        answer = c;
        why = "מחסרים מהתקציב את עלות כל הפריטים יחד.";
        break;
      default: {
        const values = [a, a + b, a + b + c, a + 2 * b + c, a + 2 * b + 2 * c];
        prompt =
          "מה החציון של " +
          [values[3], values[1], values[4], values[0], values[2]].join(", ") +
          "?";
        answer = values[2];
        why = "מסדרים בסדר עולה ובוחרים את השלישי מתוך חמישה.";
        break;
      }
    }
    if (!seen.has(prompt)) {
      rows.push({ prompt, answer, why });
      seen.add(prompt);
    }
  }
  return rows;
}
