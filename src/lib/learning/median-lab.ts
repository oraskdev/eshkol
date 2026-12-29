export const readings = [18, 30, 42] as const;
export const original = [2, 4, 5, 7, 12];

export function compareReadings(minutes: typeof readings[number]) {
  return [
    { label: "תיקון המדידה האחרונה", values: [...original.slice(0, -1), minutes] },
    { label: "הוספת נסיעה חדשה", values: [...original, minutes] },
  ].map(({ label, values }) => {
    const sum = values.reduce((total, n) => total + n, 0);
    const left = Math.floor((values.length - 1) / 2);
    const right = Math.floor(values.length / 2);
    return { label, values, sum, left, right, mean: sum / values.length,
      median: (values[left] + values[right]) / 2 };
  });
}
