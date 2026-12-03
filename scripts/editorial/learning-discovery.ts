import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { PrismaClient } from "@prisma/client";
import { writeJson } from "./model";

const brief = z.object({
  slug: z.string().regex(/^[a-z][a-z0-9-]{4,49}$/),
  title: z.string().min(6).max(110),
  subject: z.enum([
    "מתמטיקה",
    "מדעי המחשב וחשיבה אלגוריתמית",
    "חשיבה כמותית ואקדמית",
  ]),
  band: z.enum(["א׳–ג׳", "ד׳–ו׳", "ז׳–ט׳", "י׳–י״ב", "אקדמיה"]),
  fact: z.string().min(70).max(650),
});
export type LearningBrief = z.infer<typeof brief>;
const calc = z.object({
  operation: z.enum([
    "add",
    "subtract",
    "multiply",
    "divide",
    "power",
    "gcd",
    "choose",
  ]),
  a: z.number().finite(),
  b: z.number().finite(),
  result: z.number().finite(),
});
export function witness(raw: unknown) {
  const { operation, a, b, result } = calc.parse(raw);
  if (Math.abs(a) > 1e8 || Math.abs(b) > 1e8 || (a === 0 && b === 0))
    return false;
  let n: number;
  switch (operation) {
    case "add":
      n = a + b;
      break;
    case "subtract":
      n = a - b;
      break;
    case "multiply":
      n = a * b;
      break;
    case "divide":
      if (!b) return false;
      n = a / b;
      break;
    case "power":
      if (Math.abs(b) > 20) return false;
      n = a ** b;
      break;
    case "gcd": {
      if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) return false;
      let x = Math.abs(a),
        y = Math.abs(b);
      while (y) [x, y] = [y, x % y];
      n = x;
      break;
    }
    case "choose": {
      if (
        !Number.isSafeInteger(a) ||
        !Number.isSafeInteger(b) ||
        a < 0 ||
        a > 50 ||
        b < 0 ||
        b > a
      )
        return false;
      n = 1;
      for (let k = 1; k <= b; k++) n = (n * (a - k + 1)) / k;
      break;
    }
  }
  return (
    Number.isFinite(n) && Math.abs(n - result) < 1e-8 * Math.max(1, Math.abs(n))
  );
}
const group = "discovered-learning-briefs";
export async function discoveredBriefs(db: PrismaClient) {
  const rs = await db.editorialOpportunity.findMany({
    where: { cluster: group, state: "VERIFIED" },
    select: { reason: true },
  });
  return rs.map((r) => brief.parse(JSON.parse(r.reason).brief));
}
const assessment = z.object({
  accurate: z.boolean(),
  novel: z.boolean(),
  grounded: z.boolean(),
  safe: z.boolean(),
  why: z.string().min(30).max(1200),
});
const proposal = z.object({
  topics: z
    .array(
      brief.extend({ intent: z.string(), checks: z.array(calc).min(2).max(5) }),
    )
    .min(1)
    .max(7),
});
export async function replenishLearningBriefs(
  db: PrismaClient,
  existingTitles: string[],
  seedTitles: string[],
  schoolBands: readonly string[],
) {
  const decisions = readFileSync("content/seo/assessments.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(
      (s) =>
        JSON.parse(s) as {
          id: string;
          primary: string;
          action: string;
          canonical: string | null;
          rationale: string;
        },
    );
  const pending = decisions.filter(
    (d) =>
      d.action === "commission_or_expand" &&
      !d.canonical &&
      /חשבון|כפל|חילוק|מספר|פונקצי|סדרה|הסתברות|סטטיסטי|שברים|משווא|גאומטר|ממוצע|נגזרת|חזקות|מדידה|פיזיקה|אלגברה|בעיות מילוליות/.test(
        d.primary,
      ),
  );
  const slot = Math.floor(Date.now() / 600000),
    key = "research-quantitative-" + slot;
  const held = await db.editorialOpportunity.createMany({
    data: [
      {
        key,
        cluster: "learning-research-runs",
        query: "Unserved mathematical decisions",
        state: "RUNNING",
        source: "content/seo/assessments.jsonl",
        reason: "Evidence checks pending",
      },
    ],
    skipDuplicates: true,
  });
  if (!held.count) return;
  const titles = [...new Set([...existingTitles, ...seedTitles])];
  const offset = (slot * 7) % Math.max(1, pending.length);
  const intent = [...pending.slice(offset), ...pending.slice(0, offset)].slice(
    0,
    22,
  );
  const input = JSON.stringify({
    unservedEditorialIntents: intent.map((x) => ({
      id: x.id,
      need: x.primary,
      decision: x.rationale,
    })),
    covered: titles,
    schoolBands,
  });
  try {
    const proposed = proposal.parse(
      await writeJson(
        db,
        key,
        "gap-research",
        "Research the supplied editorial inventory. Propose at most 7 genuinely new mathematical or algorithmic learning objectives in Hebrew that would help with the unresolved intent groups. A lesson must not be a keyword variant, different numbers in an existing task, or a grade re-label. Give one original, precise worked mini-proof in the fact field for each, using two independent, nontrivial operations to check the argument. Do not claim official alignment or use history, biomedicine, law, personal data or external empirical claims. Return JSON {topics:[{slug,title,subject,band,fact,intent,checks:[{operation,a,b,result}]}]}. The intent is an actual id from the stock. Subject must be אחת מ: מתמטיקה, מדעי המחשב וחשיבה אלגוריתמית, חשיבה כמותית ואקדמית. Band must be one of א׳–ג׳, ד׳–ו׳, ז׳–ט׳, י׳–י״ב, אקדמיה. Slug is stable kebab-case English. Operations permitted: add,subtract,multiply,divide,power,gcd,choose. Return fewer topics when there is no educationally meaningful new objective.",
        input,
        4300,
      ),
    );
    const kept = proposed.topics.filter(
      (t) =>
        intent.some((x) => x.id === t.intent) &&
        !titles.includes(t.title) &&
        t.checks.every(witness) &&
        new Set(t.checks.map((w) => JSON.stringify(w))).size >= 2,
    );
    if (!kept.length) throw Error("No fresh checked learning objective");
    const assessments = z
      .object({ results: z.array(assessment.extend({ slug: z.string() })) })
      .parse(
        await writeJson(
          db,
          key,
          "gap-review",
          "Inspect each proposed teaching objective against the existing catalogue. Re-solve the worked example; confirm both machine checks actually substantiate the stated fact and that it is self-contained. Reject adjacent paraphrases, difficulty or grade variants, overclaiming, wrong mathematical facts, ambiguous tasks and unsafe or unrelated topics. Return JSON {results:[{slug,accurate,novel,grounded,safe,why}]} with a concrete independent calculation for each.",
          JSON.stringify({ kept, covered: titles }),
          2400,
        ),
      );
    for (const t of kept) {
      const v = assessments.results.find((r) => r.slug === t.slug);
      if (!v?.accurate || !v.novel || !v.grounded || !v.safe) continue;
      await db.editorialOpportunity.createMany({
        data: [
          {
            key: "discovered-unit-" + t.slug,
            query: t.title,
            source: "content/seo/assessments.jsonl#" + t.intent,
            cluster: group,
            state: "VERIFIED",
            reason: JSON.stringify({
              brief: brief.parse(t),
              intent: t.intent,
              witness: t.checks,
              review: v.why,
              signature: createHash("sha256").update(t.fact).digest("hex"),
            }),
          },
        ],
        skipDuplicates: true,
      });
      titles.push(t.title);
    }
    await db.editorialOpportunity.update({
      where: { key },
      data: {
        state: "FINISHED",
        reason: "Checked curriculum briefing complete",
      },
    });
  } catch (e) {
    await db.editorialOpportunity.update({
      where: { key },
      data: {
        state: "HOLD",
        reason: "No approved discovery or provider unavailable",
      },
    });
    throw e;
  }
}
