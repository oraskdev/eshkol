"use server";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireZone } from "@/lib/auth/session";
import { audit } from "@/lib/services/activity";
import { decideAd, takeDownAd } from "@/lib/tutors/ads";
import { boardOpen, sendOpeningNotices, setBoardOpen } from "@/lib/tutors/board";
import { keepReported } from "@/lib/tutors/contact";
import { previewImport, runImport, sendImportNotices, whatsappNotice } from "@/lib/tutors/import";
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
    const { mail } = r, open = await boardOpen();
    if (mail) after(() => sendTutorMail({ ...mail, open }).then(() => {}));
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

export type PreviewRow = { byPhone: boolean; unconfirmed?: boolean; line: number; name: string; problems: string[]; known?: string; foreign?: boolean };
/** Reads the file without saving anything. Only what the owner needs to fix rows goes back. */
export async function previewAction(text: string): Promise<{ rows: PreviewRow[]; error?: string }> {
  await superAdmin();
  if (typeof text !== "string" || text.length > 2_000_000) return { rows: [], error: "הקובץ גדול מדי." };
  const { rows, error } = await previewImport(text);
  return { error, rows: rows.map(({ line, name, problems, known, foreign, phone, unconfirmed }) => ({ line, name, problems, known, foreign, unconfirmed, byPhone: !!phone })) };
}
export async function importAction(text: string, publish: boolean, confirmed: boolean): Promise<{ added: number; approved: number; error?: string }> {
  const auth = await superAdmin();
  if (typeof text !== "string" || text.length > 2_000_000) return { added: 0, approved: 0, error: "הקובץ גדול מדי." };
  const r = await runImport(text, publish === true, confirmed === true);
  await audit(auth.userId, "TUTOR_ADS_IMPORTED", undefined, { added: r.added, approved: r.approved, confirmedByOwner: confirmed === true });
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

export async function boardAction(form: FormData) {
  const auth = await superAdmin();
  const open = form.get("open") === "1";
  if (open && form.get("legal") !== "on") redirect(PAGE + "?m=legal#board");
  const ok = await setBoardOpen(open);
  if (ok) await audit(auth.userId, open ? "TUTOR_BOARD_OPENED" : "TUTOR_BOARD_CLOSED");
  if (ok && open) after(() => sendOpeningNotices().then(() => {}));
  revalidatePath(PAGE);
  redirect(PAGE + "?m=" + (ok ? (open ? "opened" : "closed") : "few") + "#board");
}
export async function openingNoticesAction() {
  const auth = await superAdmin();
  await audit(auth.userId, "TUTOR_OPENING_NOTICES_RESENT");
  after(() => sendOpeningNotices().then(() => {}));
  redirect(PAGE + "?m=notices#board");
}
export async function keepAction(form: FormData) {
  const auth = await superAdmin();
  const id = String(form.get("id") ?? "");
  const ok = await keepReported(id);
  if (ok) await audit(auth.userId, "TUTOR_REPORTS_CLEARED", id);
  revalidatePath(PAGE);
  redirect(PAGE + "?m=" + (ok ? "kept" : "changed") + "#reports");
}

/** Opens WhatsApp with the notice for one tutor who gave only a phone number. */
export async function whatsappAction(id: string): Promise<string | null> {
  const auth = await superAdmin();
  const url = typeof id === "string" ? await whatsappNotice(id) : null;
  if (url) await audit(auth.userId, "TUTOR_PHONE_NOTICE", id);
  return url;
}
