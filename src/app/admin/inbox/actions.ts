"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { SALES } from "@/lib/public-site";
import { getBrand } from "@/lib/classroom";
import { mailDomain, sendPlainEmail } from "@/lib/email";
import { cleanLocalPart, isValidEmail, replySubject, threadKeyOf } from "@/lib/inbox";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/services/activity";
import type { FormState } from "@/components/ui/forms";

async function fromHeader(address: string) {
  if (address.toLowerCase() === SALES.toLowerCase()) return `KitaAlef <${SALES}>`;
  const brand = await getBrand();
  // Display name must not contain characters that break the header.
  return `${brand.appNameEn.replace(/[<>"\r\n]/g, "")} <${address}>`;
}

export async function replyAction(_: FormState, form: FormData): Promise<FormState> {
  const auth = await requireZone("admin");
  const domain = mailDomain();
  if (!domain) return { error: "שליחת מיילים לא מוגדרת (EMAIL_FROM / RESEND_API_KEY)." };
  if (!rateLimit(`mail:${auth.userId}`, 30, 60 * 60_000)) return { error: "נשלחו יותר מדי מיילים בשעה האחרונה." };
  const text = String(form.get("text") ?? "").trim().slice(0, 20_000);
  if (!text) return { error: "כתבו תשובה." };
  const original = await prisma.inboxMessage.findFirst({ where: { threadKey: String(form.get("threadKey") ?? ""), direction: "IN" }, orderBy: { createdAt: "desc" } });
  if (!original) return { error: "השיחה לא נמצאה." };
  // Reply from the address the person wrote to.
  const fromAddr = original.toAddr.endsWith("@" + domain) ? original.toAddr : `info@${domain}`;
  const subject = replySubject(original.subject);
  const sent = await sendPlainEmail({
    from: await fromHeader(fromAddr), to: original.fromAddr, subject, text,
    headers: original.messageId ? { "In-Reply-To": original.messageId, References: original.messageId } : undefined,
  });
  if (!sent.ok) return { error: `השליחה נכשלה: ${sent.error}` };
  await prisma.inboxMessage.create({ data: { direction: "OUT", providerId: sent.id, threadKey: original.threadKey, fromAddr, toAddr: original.fromAddr, subject, text, isRead: true, sentById: auth.userId, inReplyTo: original.messageId } });
  await audit(auth.userId, "INBOX_REPLY_SENT", original.fromAddr);
  revalidatePath("/admin/inbox");
  return { ok: "התשובה נשלחה ✅" };
}

export async function composeAction(_: FormState, form: FormData): Promise<FormState> {
  const auth = await requireZone("admin");
  const domain = mailDomain();
  if (!domain) return { error: "שליחת מיילים לא מוגדרת (EMAIL_FROM / RESEND_API_KEY)." };
  if (!rateLimit(`mail:${auth.userId}`, 30, 60 * 60_000)) return { error: "נשלחו יותר מדי מיילים בשעה האחרונה." };
  const to = String(form.get("to") ?? "").trim().toLowerCase();
  const subject = String(form.get("subject") ?? "").replace(/[\r\n]/g, " ").trim().slice(0, 200);
  const text = String(form.get("text") ?? "").trim().slice(0, 20_000);
  if (!isValidEmail(to)) return { error: "כתובת הנמען לא תקינה." };
  if (!subject || !text) return { error: "צריך נושא ותוכן." };
  const fromAddr = `${cleanLocalPart(String(form.get("fromLocal") ?? "sales"))}@${domain}`;
  const sent = await sendPlainEmail({ from: await fromHeader(fromAddr), to, subject, text });
  if (!sent.ok) return { error: `השליחה נכשלה: ${sent.error}` };
  const threadKey = threadKeyOf(to, subject);
  await prisma.inboxMessage.create({ data: { direction: "OUT", providerId: sent.id, threadKey, fromAddr, toAddr: to, subject, text, isRead: true, sentById: auth.userId } });
  await audit(auth.userId, "INBOX_MAIL_SENT", to);
  revalidatePath("/admin/inbox");
  redirect(`/admin/inbox?t=${encodeURIComponent(threadKey)}`);
}

export async function deleteThreadAction(form: FormData) {
  const auth = await requireZone("admin");
  const threadKey = String(form.get("threadKey") ?? "");
  if (!threadKey) return;
  await prisma.inboxMessage.deleteMany({ where: { threadKey } });
  await audit(auth.userId, "INBOX_THREAD_DELETED");
  revalidatePath("/admin/inbox");
  redirect("/admin/inbox");
}

export async function markUnreadAction(form: FormData) {
  await requireZone("admin");
  const last = await prisma.inboxMessage.findFirst({ where: { threadKey: String(form.get("threadKey") ?? ""), direction: "IN" }, orderBy: { createdAt: "desc" } });
  if (last) await prisma.inboxMessage.update({ where: { id: last.id }, data: { isRead: false } });
  revalidatePath("/admin/inbox");
  redirect("/admin/inbox");
}

export async function setOrderStatus(form: FormData) {
  await requireZone("admin");
  const ordered = form.get("ordered") === "yes";
  await prisma.inboxMessage.updateMany({
    where: { id: String(form.get("id") ?? ""), direction: "IN", salesTopic: { not: null },
      orderedAt: ordered ? null : { not: null } },
    data: { orderedAt: ordered ? new Date() : null },
  });
  revalidatePath("/admin/inbox");
}
