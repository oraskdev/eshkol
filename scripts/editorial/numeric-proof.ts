// The blind reader translates each quantitative task to a short calculation.
// The verifier executes a fixed arithmetic vocabulary, independent of the author or reviewer model.
export const numericInstructions =
  "For every numeric answer also give an independent computation from the actual quantities or counted items in the public problem, using postfix notation as a string (e.g. '9 5 - 3 *' for (9-5)*3). Supported binary operations + - * / ^ min max and unary abs sqrt floor ceil round. For direct counting use one 1 per observed item and add them. For zero observed items use 'empty-count' only if none satisfy the stated condition. For a single observed item use 'single-count'. For a literal number copied from the task use 'copy:NUMBER' only when the prompt explicitly asks to copy an existing number. Never manufacture unnecessary terms to coincide with a proposed answer. For a non-numeric answer use an empty string. Explain which given values or items support that calculation in the separate report.";
const number = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
function target(answer: string) {
  const clean = answer.trim().replace(/−/g, "-");
  if (number.test(clean)) return Number(clean);
  const parts = clean.split("/");
  if (
    parts.length === 2 &&
    parts.every((p) => number.test(p.trim())) &&
    Number(parts[1]) !== 0
  )
    return Number(parts[0]) / Number(parts[1]);
  return null;
}
export function isNumericAnswer(value: string) {
  return target(value) !== null;
}
export function verifiedCalculation(
  answer: string,
  calculation: unknown,
  prompt: string,
) {
  const expected = target(answer);
  if (expected === null) return true;
  if (
    typeof calculation !== "string" ||
    !calculation.trim() ||
    calculation.length > 240
  )
    return false;
  const calc = calculation.trim();
  if (calc === "empty-count" || calc === "single-count")
    return (
      expected === (calc === "empty-count" ? 0 : 1) &&
      /כמה|ספרו|מנו|מספר|count/i.test(prompt)
    );
  if (calc.startsWith("copy:")) {
    const literal = calc.slice(5);
    return (
      number.test(literal) &&
      Number(literal) === expected &&
      /העתיקו|העתק|כתבו את המספר שמופיע|copy/i.test(prompt) &&
      prompt.match(/[+-]?\d+(?:\.\d+)?/g)?.includes(literal) === true
    );
  }
  const tokens = calc.split(/\s+/),
    stack: number[] = [];
  if (tokens.length < 2 || tokens.length > 60) return false;
  for (const token of tokens) {
    if (number.test(token)) {
      const n = Number(token);
      if (Math.abs(n) > 1e10) return false;
      stack.push(n);
      continue;
    }
    const b = stack.pop();
    if (b === undefined) return false;
    let value: number;
    switch (token) {
      case "abs":
        value = Math.abs(b);
        break;
      case "sqrt":
        value = Math.sqrt(b);
        break;
      case "floor":
        value = Math.floor(b);
        break;
      case "ceil":
        value = Math.ceil(b);
        break;
      case "round":
        value = Math.round(b);
        break;
      default: {
        const a = stack.pop();
        if (a === undefined) return false;
        switch (token) {
          case "+":
            value = a + b;
            break;
          case "-":
            value = a - b;
            break;
          case "*":
            value = a * b;
            break;
          case "/":
            value = a / b;
            break;
          case "^":
            if (Math.abs(b) > 30) return false;
            value = a ** b;
            break;
          case "min":
            value = Math.min(a, b);
            break;
          case "max":
            value = Math.max(a, b);
            break;
          default:
            return false;
        }
      }
    }
    if (!Number.isFinite(value) || Math.abs(value) > 1e13) return false;
    stack.push(value);
  }
  return stack.length === 1 && Math.abs(stack[0] - expected) < 1e-8;
}
