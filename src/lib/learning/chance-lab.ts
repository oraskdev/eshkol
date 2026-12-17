// Add one independent trial at a time. Each outcome branches into a
// failure (same number of successes) or a success (one more).
export function distribution(trials: number, probability: number) {
  let weights = [1];
  for (let i = 0; i < trials; i++) {
    const next = new Array<number>(weights.length + 1).fill(0);
    weights.forEach((weight, count) => {
      next[count] += weight * (1 - probability);
      next[count + 1] += weight * probability;
    });
    weights = next;
  }
  return weights;
}

export function chanceText(weight: number) {
  const percent = weight * 100;
  if (percent > 0 && percent < 0.01) return "<0.01%";
  if (percent < 99.999999999 && percent > 99.99) return ">99.99%";
  return Number(percent.toFixed(2)) + "%";
}
