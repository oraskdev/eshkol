import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
const label = z.string().trim().min(1).max(48);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const instant = new Date(value + "T12:00:00Z");
    return (
      Number.isFinite(+instant) && instant.toISOString().slice(0, 10) === value
    );
  });
const profile = z.object({ id: z.uuid(), label, grade: z.string().max(12) });
const entry = z.object({
  id: z.uuid(),
  slug: z.string().min(1).max(200),
  profileId: z.uuid().nullable(),
  folder: label,
  date: date.nullable(),
  done: z.boolean(),
});
const state = z.object({ profiles: z.array(profile), entries: z.array(entry) });
export type StudyPlan = z.infer<typeof state>;
export const grades = [
  "גן",
  "א׳",
  "ב׳",
  "ג׳",
  "ד׳",
  "ה׳",
  "ו׳",
  "ז׳",
  "ח׳",
  "ט׳",
  "י׳",
  "י״א",
  "י״ב",
  "אקדמיה",
];
export const planOperation = z.discriminatedUnion("op", [
  z.object({ op: z.literal("add-profile"), label, grade: z.enum(grades) }),
  z.object({ op: z.literal("remove-profile"), id: z.uuid() }),
  z.object({
    op: z.literal("plan"),
    slug: entry.shape.slug,
    folder: label,
    date: date.nullable(),
    profileId: z.uuid().nullable(),
  }),
  z.object({ op: z.literal("complete"), id: z.uuid(), done: z.boolean() }),
  z.object({ op: z.literal("remove"), id: z.uuid() }),
]);
export function readPlan(raw: unknown): StudyPlan {
  return raw == null ? { profiles: [], entries: [] } : state.parse(raw);
}
export async function changePlan(
  accountId: string,
  op: z.infer<typeof planOperation>,
) {
  return prisma.$transaction(async (tx) => {
    // A concurrent task or profile edit must observe the previous committed plan.
    const owner = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM "LearningAccount" WHERE id = ${accountId} FOR UPDATE`;
    if (!owner.length) return 404;
    const raw = await tx.learningPlan.findUnique({ where: { accountId } });
    const plan = readPlan(raw?.data);
    switch (op.op) {
      case "add-profile":
        if (plan.profiles.some((p) => p.label === op.label)) return 409;
        if (plan.profiles.length >= 12) return 422;
        plan.profiles.push({
          id: randomUUID(),
          label: op.label,
          grade: op.grade,
        });
        break;
      case "remove-profile":
        if (!plan.profiles.some((p) => p.id === op.id)) return 404;
        plan.profiles = plan.profiles.filter((p) => p.id !== op.id);
        for (const item of plan.entries)
          if (item.profileId === op.id) item.profileId = null;
        break;
      case "plan": {
        if (op.profileId && !plan.profiles.some((p) => p.id === op.profileId))
          return 404;
        const saved = await tx.learningItem.findFirst({
          where: { accountId, slug: op.slug, saved: true },
          select: { slug: true },
        });
        if (!saved) return 404;
        if (
          plan.entries.some(
            (e) =>
              e.slug === op.slug &&
              e.profileId === op.profileId &&
              e.date === op.date &&
              e.folder === op.folder,
          )
        )
          return 200;
        if (plan.entries.length >= 250) return 422;
        plan.entries.push({
          id: randomUUID(),
          slug: op.slug,
          folder: op.folder,
          date: op.date,
          profileId: op.profileId,
          done: false,
        });
        break;
      }
      case "complete": {
        const item = plan.entries.find((e) => e.id === op.id);
        if (!item) return 404;
        item.done = op.done;
        break;
      }
      case "remove":
        plan.entries = plan.entries.filter((e) => e.id !== op.id);
        break;
    }
    await tx.learningPlan.upsert({
      where: { accountId },
      create: { accountId, data: plan },
      update: { data: plan },
    });
    return 200;
  });
}
