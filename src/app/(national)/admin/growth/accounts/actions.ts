"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { audit } from "@/lib/services/activity";

/** Label / unlabel a public learning account as QA/test. Super admin only, audited. */
export async function setAccountQaAction(form: FormData) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) return;
  const id = String(form.get("id") ?? "");
  const on = form.get("qa") === "1";
  const found = await prisma.learningAccount.findUnique({ where: { id }, select: { id: true } });
  if (!found) return;
  await prisma.learningAccount.update({ where: { id }, data: { qaSynthetic: on, qaMarkedAt: on ? new Date() : null } });
  await audit(auth.userId, on ? "LEARNING_ACCOUNT_MARKED_QA" : "LEARNING_ACCOUNT_UNMARKED_QA", id);
  revalidatePath("/admin/growth/accounts");
}
