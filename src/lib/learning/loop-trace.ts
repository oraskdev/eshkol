export const runs = [
  { label: "צבירת נקודות", start: 6, delta: 4, turns: 3 },
  { label: "איבוד נקודות", start: 21, delta: -3, turns: 4 },
  { label: "בלי תורות", start: 8, delta: 5, turns: 0 },
].map(({ label, start, delta, turns }) => {
  const code = [
    `score = ${start}`,
    `for i in range(${turns}):`,
    `    score ${delta > 0 ? "+" : "-"}= ${Math.abs(delta)}`,
    "print(score)",
  ].join("\n");
  const rows = Array.from({length: turns}, (_, i) => ({
    i, before: start + i * delta, after: start + (i + 1) * delta,
  }));
  return { label, start, rows, code };
});
