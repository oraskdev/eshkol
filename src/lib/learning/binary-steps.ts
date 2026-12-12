// Unsigned, non-negative small integers from the lesson presets.
export function divisionSteps(value: number) {
  const rows = [];
  let n = value, digits = "";
  do {
    const quotient = Math.floor(n / 2), remainder = n % 2;
    digits = remainder + digits;
    rows.push({ n, quotient, remainder, digits });
    n = quotient;
  } while (n > 0);
  return rows;
}

export function additionSteps(left: number, right: number) {
  let carry = 0, digits = "", place = 1;
  const rows = [];
  do {
    const a = left % 2, b = right % 2;
    const total = a + b + carry;
    const next = Math.floor(total / 2);
    digits = (total % 2) + digits;
    rows.push({ a, b, carry, total, next, digits, place });
    left = Math.floor(left / 2);
    right = Math.floor(right / 2);
    carry = next;
    place *= 2;
  } while (left || right || carry);
  return rows;
}
