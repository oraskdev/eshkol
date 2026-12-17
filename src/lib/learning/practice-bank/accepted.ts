import report from "../../../../content/completion/practice-bank-answers.json";

// Digests written by scripts/practice-bank/verify.py, the independent Python checker.
// An exercise counts as verified only when its exact prompt, answer and worked
// solution match a digest that the checker produced after re-solving it.
const accepted = new Map<string, Set<string>>();
for (const [family, row] of Object.entries(report.families as Record<string, { digests: string }>)) {
  const set = new Set<string>();
  for (let i = 0; i < row.digests.length; i += 16) set.add(row.digests.slice(i, i + 16));
  accepted.set(family, set);
}

export function acceptedBankDigests(family: string) {
  return accepted.get(family) ?? new Set<string>();
}
