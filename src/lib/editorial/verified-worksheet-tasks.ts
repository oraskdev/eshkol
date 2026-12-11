import { createHash } from "node:crypto";
import reviews from "../../../content/completion/verified-worksheet-tasks.json";

type WorkedTask = { prompt: string; answer: string; why: string };

export function workedTaskDigest({ prompt, answer, why }: WorkedTask) {
  return createHash("sha256").update(JSON.stringify([prompt, answer, why])).digest("hex");
}

const verified = new Map<string, Set<string>>();
for (const review of reviews) {
  for (const [slug, digests] of Object.entries(review.worksheets)) {
    const accepted = verified.get(slug) ?? new Set<string>();
    for (const digest of digests ?? []) accepted.add(digest);
    verified.set(slug, accepted);
  }
}

export function hasVerifiedWorksheetTask(slug: string, task: WorkedTask) {
  const digests = verified.get(slug);
  return digests !== undefined && digests.has(workedTaskDigest(task));
}
