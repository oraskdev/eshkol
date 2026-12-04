import { createHash } from "node:crypto";
import facets from "../../src/lib/learning/catalogue-facets.json";
import { grades, matchesLearningBand } from "../../src/lib/learning/search";
import type { Resource } from "../../src/lib/learning/catalog";
import type { Worksheet } from "../../src/lib/learning/editorial-supplement";
import { worksheetEntries } from "../../src/lib/learning/worksheet-filters";

const cohorts = [
  ...grades,
  ...facets.bands.filter((b) => b.startsWith("גן ") || b === "אקדמיה"),
];
const approaches = [
  "identify decisive evidence",
  "reconstruct an unknown",
  "diagnose a specific error",
  "compare two methods",
  "design a discriminating test",
  "interpret a representation",
  "apply under a changed constraint",
  "check a boundary case",
  "trace a process",
  "justify a choice",
  "test a counterexample",
  "compose a model",
  "find missing information",
  "predict then verify",
  "reconcile two observations",
];
type State = { state: string; assessedAt: Date };
export function coverageCandidate(
  papers: Worksheet[],
  lessons: Resource[],
  jobs: Map<string, State>,
  now: Date,
) {
  const rows = worksheetEntries(papers, lessons);
  const sourceBySubject = new Map(facets.subjects.map((s) => [s.label, s]));
  for (const r of lessons)
    if (!sourceBySubject.has(r.subject))
      sourceBySubject.set(r.subject, {
        label: r.subject,
        path: "/learn/" + r.slug,
        title: r.title,
        description: r.intro,
      });
  const counts = new Map<string, number>();
  const keyOf = (band: string, subject: string, level: string) =>
    [band, subject, level].join("|");
  for (const row of rows)
    for (const band of cohorts.filter((b) => matchesLearningBand(row.band, b)))
      for (const subject of row.subjects)
        for (const level of row.levels) {
          const id = keyOf(band, subject, level);
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
  let best:
    | {
        band: string;
        subject: string;
        level: string;
        count: number;
        source: (typeof facets.subjects)[number];
        key: string;
        purpose: string;
        approach: string;
        rank: string;
      }
    | undefined;
  for (const band of cohorts)
    for (const [subject, source] of sourceBySubject)
      for (const level of facets.levels) {
        const id = keyOf(band, subject, level),
          count = counts.get(id) ?? 0;
        if (count >= 10 || (best && count > best.count)) continue;
        const hash = createHash("sha256").update(id).digest("hex").slice(0, 18);
        for (let i = 0; i < approaches.length; i++) {
          const purpose = "coverage-" + hash + "-" + i,
            key = "print-" + purpose,
            prior = jobs.get(key);
          if (
            prior &&
            (["PUBLISHED", "HOLD"].includes(prior.state) ||
              (prior.state === "RUNNING" && +prior.assessedAt > +now - 900000))
          )
            continue;
          const rank = (prior?.state === "REVISE" ? "0" : "1") + hash;
          if (!best || count < best.count || rank < best.rank)
            best = {
              band,
              subject,
              level,
              source,
              count,
              purpose,
              key,
              rank,
              approach: approaches[i],
            };
          break;
        }
      }
  if (!best) return;
  const { band, subject, level, source, key, purpose, approach } = best;
  const lesson = lessons.find((r) => source.path === "/learn/" + r.slug) ?? {
    slug: source.path.split("/").pop()!,
    title: source.title,
    intro: source.description,
    example: source.description,
    band,
    subject,
    centers: [],
  };
  const siblings = papers.filter(
    (p, i) =>
      p.topic === lesson.slug ||
      (rows[i].subjects.includes(subject) && matchesLearningBand(p.band, band)),
  );
  return {
    key,
    purpose,
    lesson: { ...lesson, band, subject },
    siblings,
    level,
    source: source.path,
    objective: `Exact subject: ${subject}. Target age/grade: ${band}. Difficulty within this age: ${level}. Learning objective: ${approach}. Use the reference for the domain, adapt the real subject to this learner. Accept only when all three tasks directly teach this subject and level. For preschool require play, objects and educator-read language; reject age-inappropriate or merely relabelled material. All needed information must appear on paper. Reject an unsuitable combination, never invent a curriculum claim.`,
  };
}
