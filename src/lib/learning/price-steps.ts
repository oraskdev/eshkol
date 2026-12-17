export type Deal = { price: number; first: number; second: number };

// All listed starting prices are whole shekels. Two whole percentage rates
// keep both answers exact in agorot, including e.g. 115% followed by 85%.
export function priceSteps({price, first, second}: Deal, increase: boolean) {
  const start = price * 100;
  const middle = price * (100 + (increase ? first : -first));
  const end = middle * (100 - second) / 100;
  return { start, middle, end, reduction: middle - end };
}

export function priceMissions(increase: boolean) {
  return increase ? [
    { price: 200, first: 25, second: 25, goal: 20000, hint: "המחיר עלה ב־50 שקלים. איזה אחוז הם מתוך 250 שקלים?" },
    { price: 120, first: 50, second: 10, goal: 13500, hint: "אחרי העלייה המחיר הוא 180 שקלים. חשבו כמה צריך להוריד ממנו כדי להגיע ל־135." },
    { price: 160, first: 25, second: 20, goal: 14000, hint: "איזה חלק מ־200 שקלים צריך להישאר כדי לשלם 140 שקלים?" },
  ] : [
    { price: 200, first: 20, second: 10, goal: 12000, hint: "אחרי ההנחה הראשונה נשארו 160 שקלים. כמה אחוזים מהם הם 40 שקלים?" },
    { price: 150, first: 40, second: 20, goal: 8100, hint: "אחרי ההנחה הראשונה נשארו 90 שקלים. חפשו את שיעור ההנחה שחוסכת 9 שקלים." },
    { price: 240, first: 25, second: 25, goal: 10800, hint: "המחיר אחרי ההנחה הראשונה הוא 180 שקלים. חשבו את היחס בין החיסכון הנוסף ל־180." },
  ];
}
