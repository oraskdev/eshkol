"use server";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireZone } from "@/lib/auth/session";
import { audit } from "@/lib/services/activity";
import { decideAd, takeDownAd } from "@/lib/tutors/ads";
import { previewImport, runImport, sendImportNotices } from "@/lib/tutors/import";
import { sendTutorMail } from "@/lib/tutors/mail";

const PAGE = "/admin/growth/tutors";
async function superAdmin() {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) redirect("/admin");
  return auth;
}

/** Audited by ad id only: names and addresses stay out of the log. */
export async function decideAction(form: FormData) {
  const auth = await superAdmin();
  const id = String(form.get("id") ?? ""), decision = form.get("decision") === "approve" ? "approve" : "reject";
  if (decision === "approve" && form.get("read") !== "on") redirect(PAGE + "?m=read#queue");
  const r = await decideAd(id, Number(form.get("revision")), decision, String(form.get("reason") ?? ""));
  if (r.ok) {
    await audit(auth.userId, decision === "approve" ? "TUTOR_AD_APPROVED" : "TUTOR_AD_REJECTED", id);
    const { mail } = r;
    if (mail) after(() => sendTutorMail(mail).then(() => {}));
  }
  revalidatePath(PAGE);
  redirect(PAGE + "?m=" + (r.ok ? decision : "changed") + "#queue");
}
export async function takeDownAction(form: FormData) {
  const auth = await superAdmin();
  const id = String(form.get("id") ?? "");
  const r = await takeDownAd(id, String(form.get("reason") ?? ""));
  if (r.ok) {
    await audit(auth.userId, "TUTOR_AD_TAKEN_DOWN", id);
    const { mail } = r;
    if (mail) after(() => sendTutorMail(mail).then(() => {}));
  }
  revalidatePath(PAGE);
  redirect(PAGE + "?m=" + (r.ok ? "down" : "changed") + "#approved");
}

export type PreviewRow = { line: number; name: string; problems: string[]; known?: string; foreign?: boolean };
/** Reads the file without saving anything. Only what the owner needs to fix rows goes back. */
export async function previewAction(text: string): Promise<{ rows: PreviewRow[]; error?: string }> {
  await superAdmin();
  if (typeof text !== "string" || text.length > 2_000_000) return { rows: [], error: "הקובץ גדול מדי." };
  const { rows, error } = await previewImport(text);
  return { error, rows: rows.map(({ line, name, problems, known, foreign }) => ({ line, name, problems, known, foreign })) };
}
export async function importAction(text: string, publish: boolean): Promise<{ added: number; approved: number; error?: string }> {
  const auth = await superAdmin();
  if (typeof text !== "string" || text.length > 2_000_000) return { added: 0, approved: 0, error: "הקובץ גדול מדי." };
  const r = await runImport(text, publish === true);
  await audit(auth.userId, "TUTOR_ADS_IMPORTED", undefined, { added: r.added, approved: r.approved });
  if (r.added) after(() => sendImportNotices().then(() => {}));
  revalidatePath(PAGE);
  return r;
}
export async function noticesAction() {
  const auth = await superAdmin();
  await audit(auth.userId, "TUTOR_NOTICES_RESENT");
  after(() => sendImportNotices().then(() => {}));
  redirect(PAGE + "?m=notices");
}
