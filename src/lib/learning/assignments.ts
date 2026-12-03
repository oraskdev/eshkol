import { editorialSolutions } from "./editorial-solutions";
import { randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import prompts from "./additional-questions.json";
import { prisma } from "@/lib/db";
const entries: Record<string, string[]> = prompts;
const code = z.string().regex(/^[a-f0-9]{32}$/);
const slug = z
  .string()
  .refine(
    (s) =>
      Object.hasOwn(entries, s) ||
      Object.hasOwn(editorialSolutions().practice, s),
  );
export const assignmentOperation = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("create"),
    title: z.string().trim().min(2).max(80),
    topics: z
      .array(slug)
      .min(1)
      .max(8)
      .refine((a) => new Set(a).size === a.length),
  }),
  z.object({ op: z.literal("open"), code }),
  z.object({
    op: z.literal("submit"),
    code,
    choices: z.array(z.number().int().min(0).max(2)).min(1).max(8),
  }),
  z.object({ op: z.literal("close"), code }),
]);
const snapshot = z.array(
  z.object({
    prompt: z.string(),
    options: z.array(z.string()).length(3),
    answer: z.number().int(),
    explanation: z.string(),
  }),
);
export const assignmentTopics = Object.keys(entries);
export const allAssignmentTopics = () =>
  assignmentTopics.concat(Object.keys(editorialSolutions().practice));
export async function performAssignment(
  account: { id: string; verifiedAt: Date | null },
  op: z.infer<typeof assignmentOperation>,
  now = new Date(),
) {
  if (op.op === "create") {
    if (!account.verifiedAt)
      return {
        status: 403,
        body: { error: "יש לאמת את כתובת האימייל לפני יצירת משימה לקבוצה." },
      };
    const questions = op.topics.map((key) => {
      const [prompt, right, a, b, explanation] =
          entries[key] ?? editorialSolutions().practice[key],
        options = [right, a, b];
      for (let i = 2; i > 0; i--) {
        const j = randomInt(i + 1);
        [options[i], options[j]] = [options[j], options[i]];
      }
      return { prompt, options, answer: options.indexOf(right), explanation };
    });
    const assignment = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${account.id} FOR UPDATE`;
      if (
        (await tx.learningAssignment.count({
          where: { ownerId: account.id, expiresAt: { gt: now } },
        })) >= 30
      )
        return null;
      return tx.learningAssignment.create({
        data: {
          code: randomBytes(16).toString("hex"),
          ownerId: account.id,
          title: op.title,
          questions,
          expiresAt: new Date(+now + 30 * 86400000),
        },
        select: { code: true },
      });
    });
    return assignment
      ? { status: 200, body: assignment }
      : {
          status: 422,
          body: { error: "אפשר לסגור משימה ישנה כדי לפתוח משימה נוספת." },
        };
  }
  if (op.op === "close") {
    const res = await prisma.learningAssignment.updateMany({
      where: { ownerId: account.id, code: op.code, expiresAt: { gt: now } },
      data: { expiresAt: now },
    });
    return { status: res.count ? 200 : 404, body: { ok: !!res.count } };
  }
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<
      { title: string; questions: unknown }[]
    >`SELECT title,questions FROM "LearningAssignment" WHERE code=${op.code} AND "expiresAt">${now} FOR SHARE`;
    if (!rows.length)
      return {
        status: 404,
        body: { error: "הקוד אינו זמין או שהמשימה נסגרה." },
      };
    const questions = snapshot.parse(rows[0].questions),
      where = {
        assignmentCode_accountId: {
          assignmentCode: op.code,
          accountId: account.id,
        },
      };
    const result = await tx.learningAttempt.findUnique({
      where,
      select: { score: true, total: true },
    });
    if (result) return { status: 200, body: { title: rows[0].title, result } };
    if (op.op === "open")
      return {
        status: 200,
        body: {
          title: rows[0].title,
          questions: questions.map(({ prompt, options }) => ({
            prompt,
            options,
          })),
        },
      };
    if (op.choices.length !== questions.length)
      return { status: 400, body: { error: "ענו על כל השאלות לפני הגשה." } };
    const score = questions.filter((q, i) => q.answer === op.choices[i]).length;
    const proposed = { score, total: questions.length };
    await tx.learningAttempt.createMany({
      data: [{ assignmentCode: op.code, accountId: account.id, ...proposed }],
      skipDuplicates: true,
    });
    const saved = await tx.learningAttempt.findUniqueOrThrow({
      where,
      select: { score: true, total: true },
    });
    return {
      status: 200,
      body: {
        title: rows[0].title,
        result: saved,
        feedback: questions.map((q) => q.explanation),
      },
    };
  });
}
