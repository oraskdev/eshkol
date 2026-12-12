export type SortStep = {
  values: number[];
  pass: number;
  compared: [number, number];
  swapped: [number, number] | null;
  swaps: number;
  minimum: number | null;
};

// Show each comparison once. Selection makes at most one exchange per pass.
// In bubble sort, the last position of each pass is already settled.
export function traceSort(input: readonly number[], selection: boolean): SortStep[] {
  const values = [...input];
  const steps: SortStep[] = [];
  let swaps = 0;
  for (let pass = 1; pass < values.length; pass++) {
    const before = swaps;
    let minimum = pass - 1;
    for (let j = selection ? pass : 1; j < (selection ? values.length : values.length - pass + 1); j++) {
      const i = selection ? minimum : j - 1;
      const smaller = values[j] < values[i];
      let swapped: SortStep["swapped"] = null;
      if (selection) {
        if (smaller) minimum = j;
        if (j === values.length - 1 && minimum !== pass - 1) swapped = [pass - 1, minimum];
      } else if (smaller) swapped = [i, j];
      if (swapped) {
        const [a, b] = swapped;
        [values[a], values[b]] = [values[b], values[a]];
        swaps++;
      }
      steps.push({ values: [...values], pass, compared: [i, j], swapped, swaps,
        minimum: selection ? (swapped ? pass - 1 : minimum) : null });
    }
    if (!selection && swaps === before) break;
  }
  return steps;
}
