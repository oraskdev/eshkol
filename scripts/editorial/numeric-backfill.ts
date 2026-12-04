import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { z } from "zod";
import type { Worksheet } from "../../src/lib/learning/editorial-supplement";
import {
  isNumericAnswer,
  numericInstructions,
  verifiedCalculation,
} from "./numeric-proof";
import { ProviderPause, writeJson } from "./model";

type Task = { prompt: string; answer: string; why: string };
type Paper = { worksheet: Worksheet; tasks: Task[] };
export function historicalCheckKey({ worksheet, tasks }: Paper) {
  return (
    "arithmetic-" +
    createHash("sha256")
      .update(
        JSON.stringify([
          worksheet.slug,
          worksheet.method,
          tasks.map((t) => [t.prompt, t.answer, t.why]),
        ]),
      )
      .digest("hex")
      .slice(0, 32)
  );
}
const fields = {
  id: { type: "string" },
  value: { type: "string" },
  calc: { type: "string" },
  reason: { type: "string" },
};
const format = {
  type: "object",
  additionalProperties: false,
  required: ["results"],
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: Object.keys(fields),
        properties: fields,
      },
    },
  },
};
const checks = z.object({
  results: z
    .array(
      z.object({
        id: z.string(),
        value: z.string().max(100),
        calc: z.string().max(250),
        reason: z.string().min(12).max(500),
      }),
    )
    .max(15),
});
export async function recheckOlderArithmetic(db: PrismaClient) {
  if (!process.env.OPENAI_API_KEY || process.env.KITA_EDITORIAL_MODEL === "off")
    throw new ProviderPause(1800000, "disabled");
  const [units, singles, receipts] = await Promise.all([
    db.editorialLearningUnit.findMany({
      select: { worksheets: true, answers: true, proof: true },
    }),
    db.editorialPrintable.findMany({
      select: { worksheet: true, answers: true, proof: true },
    }),
    db.editorialOpportunity.findMany({
      where: { cluster: "historical-numerical-review" },
      select: { key: true, state: true, assessedAt: true },
    }),
  ]);
  const papers: Paper[] = [];
  for (const row of units) {
    const proof = row.proof as { arithmetic?: Record<string, unknown> };
    for (const w of row.worksheets as unknown as Worksheet[]) {
      const tasks = (row.answers as unknown as Record<string, Task[]>)[w.slug];
      if (
        !proof.arithmetic?.[w.slug] &&
        tasks?.some((t) => isNumericAnswer(t.answer))
      )
        papers.push({ worksheet: w, tasks });
    }
  }
  for (const row of singles) {
    const tasks = row.answers as unknown as Task[];
    if (
      !(row.proof as { arithmetic?: unknown }).arithmetic &&
      tasks.some((t) => isNumericAnswer(t.answer))
    )
      papers.push({ worksheet: row.worksheet as unknown as Worksheet, tasks });
  }
  const seen = new Map(receipts.map((r) => [r.key, r])),
    now = new Date();
  const group: { paper: Paper; key: string }[] = [];
  for (const paper of papers) {
    const key = historicalCheckKey(paper),
      prior = seen.get(key);
    if (
      prior &&
      prior.state !== "REVISE" &&
      !(prior.state === "RUNNING" && +prior.assessedAt < +now - 900000)
    )
      continue;
    const claimed = prior
      ? await db.editorialOpportunity.updateMany({
          where: { key, state: prior.state, assessedAt: prior.assessedAt },
          data: { state: "RUNNING", assessedAt: now },
        })
      : await db.editorialOpportunity.createMany({
          data: [
            {
              key,
              query: paper.worksheet.title,
              source: "/worksheets/" + paper.worksheet.slug,
              cluster: "historical-numerical-review",
              state: "RUNNING",
              reason: "Awaiting independent numerical reconstruction",
              assessedAt: now,
            },
          ],
          skipDuplicates: true,
        });
    if (claimed.count) group.push({ key, paper });
    if (group.length === 4) break;
  }
  if (!group.length) return false;
  const jobs = group.map((r, i) => ({
    id: "p" + i,
    method: r.paper.worksheet.method,
    title: r.paper.worksheet.title,
    questions: r.paper.tasks.flatMap((t, j) =>
      isNumericAnswer(t.answer)
        ? [{ id: "p" + i + "q" + j, prompt: t.prompt }]
        : [],
    ),
  }));
  const keySet = group.map((x) => x.key);
  try {
    const raw = checks.parse(
      await writeJson(
        db,
        "audit-" +
          createHash("sha256")
            .update(keySet.join(","))
            .digest("hex")
            .slice(0, 24),
        "paper-blind",
        "Blind-solve these previously published numerical problems using only their printed directions. Give each value in the exact form requested, independent working in calc, and the reasoning connecting the calculation to the givens in reason. If ambiguous or unsolvable write value=UNRESOLVED and explain the missing information. Never invent a premise. " +
          numericInstructions,
        JSON.stringify(jobs),
        3200,
        format,
      ),
    );
    for (const [i, { key, paper }] of group.entries()) {
      const results = jobs[i].questions.map((q) =>
        raw.results.filter((r) => r.id === q.id),
      );
      const success = results.every((arr, j) => {
        const question = jobs[i].questions[j],
          slot = Number(question.id.split("q")[1]),
          task = paper.tasks[slot];
        if (arr.length !== 1) return false;
        const [review] = arr;
        return (
          verifiedCalculation(task.answer, review.calc, task.prompt) &&
          verifiedCalculation(review.value, review.calc, task.prompt) &&
          isNumericAnswer(review.value)
        );
      });
      const second = seen.get(key)?.state === "REVISE";
      await db.editorialOpportunity.updateMany({
        where: { key, state: "RUNNING", assessedAt: now },
        data: {
          state: success ? "VERIFIED" : second ? "HOLD" : "REVISE",
          assessedAt: new Date(),
          canonical: "/worksheets/" + paper.worksheet.slug,
          reason: JSON.stringify({
            results: results.flat(),
            verified: success,
            checkedAt: new Date().toISOString(),
          }),
        },
      });
    }
  } catch (e) {
    await db.editorialOpportunity.updateMany({
      where: { key: { in: keySet }, state: "RUNNING", assessedAt: now },
      data: {
        state: e instanceof ProviderPause ? "RUNNING" : "HOLD",
        assessedAt: new Date(+now - 900001),
        reason: "Independent numerical review deferred",
      },
    });
    if (e instanceof ProviderPause) throw e;
  }
  return true;
}
