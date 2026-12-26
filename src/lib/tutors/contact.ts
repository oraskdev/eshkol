import "server-only";
import { prisma } from "@/lib/db";
import { adData, shown } from "./ads";
import { boardOpen } from "./board";
import { mailLocale, sendTutorMail } from "./mail";
import { CONTACT, REPORT_REASONS } from "./options";

type Account = { id: string; email: string; verifiedAt: Date | null };
type Result = { status: number; error?: string };
/** Reports from this many different accounts take an ad off the board until the super admin decides. */
export const HIDE_AFTER = 3;
const DAY = 864e5;

const clean = (v: unknown) =>
  (typeof v === "string" ? v : "").normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\n{3,}/g, "\n\n").trim();
const visible = async (id: unknown) =>
  typeof id === "string" && (await boardOpen()) ? prisma.tutorAd.findFirst({ where: { AND: [{ id }, shown] }, select: { id: true, ownerId: true, contactEmail: true, contactPhone: true, live: true, locale: true, owner: { select: { email: true } } } }) : null;

async function register(account: Account, adId: string, message: string, phone: string) {
  return prisma.$transaction(async (tx) => {
    // One request at a time per account, so parallel requests cannot pass the daily limit.
    await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${account.id} FOR UPDATE`;
    const today = await tx.tutorContact.findMany({ where: { accountId: account.id, createdAt: { gt: new Date(Date.now() - DAY) } }, select: { adId: true } });
    if (today.some((c) => c.adId === adId)) return "again" as const;
    if (today.length >= CONTACT.perDay) return "daily" as const;
    return tx.tutorContact.create({ data: { adId, accountId: account.id, message, phone: phone || null }, select: { id: true } });
  });
}
/** The number of a tutor who has no e-mail with us. Counted like a message, so nobody can collect the list. */
export async function tutorPhone(account: Account, input: Record<string, unknown>): Promise<Result & { phone?: string }> {
  if (!account.verifiedAt) return { status: 403, error: "verify" };
  const ad = await visible(input.id);
  if (!ad?.contactPhone || ad.ownerId) return { status: 404, error: "gone" };
  // Asking again for the same tutor on the same day is fine.
  if ((await register(account, ad.id, "", "")) === "daily") return { status: 429, error: "daily" };
  return { status: 200, phone: ad.contactPhone };
}

/** Sends a parent's message to one tutor. The parent's e-mail goes only to that tutor, and only with a tick. */
export async function contactTutor(account: Account, input: Record<string, unknown>, send = sendTutorMail): Promise<Result> {
  if (!account.verifiedAt) return { status: 403, error: "verify" };
  const message = clean(input.message), phone = clean(input.phone);
  if (message.length < CONTACT.message[0] || message.length > CONTACT.message[1]) return { status: 400, error: "message" };
  if (/https?:\/\/|www\./i.test(message)) return { status: 400, error: "links" };
  if (phone && !/^\+?\d(?:[\d -]{7,16})\d$/.test(phone)) return { status: 400, error: "phone" };
  if (input.share !== true) return { status: 400, error: "share" };
  const ad = await visible(input.id), to = ad && (ad.owner?.email ?? ad.contactEmail);
  if (!ad || !to) return { status: 404, error: "gone" };
  if (ad.ownerId === account.id || to.toLowerCase() === account.email.toLowerCase()) return { status: 400, error: "own" };

  const saved = await register(account, ad.id, message, phone);
  if (typeof saved === "string") return { status: 429, error: saved };
  const sent = await send({ to, locale: mailLocale(ad.locale), name: adData(ad.live)!.name, kind: "contact", key: "tutor-contact-" + saved.id, from: { email: account.email, phone: phone || null, message } });
  if (sent) return { status: 201 };
  // Nothing reached the tutor, so the parent may try again.
  await prisma.tutorContact.deleteMany({ where: { id: saved.id } });
  return { status: 503, error: "send" };
}

export async function reportTutor(account: Account, input: Record<string, unknown>): Promise<Result> {
  if (!account.verifiedAt) return { status: 403, error: "verify" };
  if (typeof input.reason !== "string" || !Object.hasOwn(REPORT_REASONS, input.reason)) return { status: 400, error: "reason" };
  const ad = await visible(input.id);
  if (!ad) return { status: 404, error: "gone" };
  if (ad.ownerId === account.id) return { status: 400, error: "own" };
  await prisma.tutorReport.createMany({ data: [{ adId: ad.id, accountId: account.id, reason: input.reason }], skipDuplicates: true });
  if ((await prisma.tutorReport.count({ where: { adId: ad.id } })) >= HIDE_AFTER) await prisma.tutorAd.updateMany({ where: { id: ad.id, hiddenAt: null }, data: { hiddenAt: new Date() } });
  return { status: 201 };
}
/** Ads with reports, hidden ones first. Who reported stays out of the screen. */
export async function reportedAds(take = 50) {
  const rows = await prisma.tutorAd.findMany({
    where: { reports: { some: {} } }, orderBy: [{ hiddenAt: { sort: "asc", nulls: "last" } }, { updatedAt: "asc" }], take,
    select: { id: true, live: true, hiddenAt: true, reports: { select: { reason: true } } },
  });
  return rows.flatMap((r) => { const ad = adData(r.live); return ad ? [{ id: r.id, ad, hidden: !!r.hiddenAt, reasons: r.reports.map((x) => x.reason) }] : []; });
}
export const reportedCount = () => prisma.tutorAd.count({ where: { reports: { some: {} } } });
/** The super admin checked the ad and found it fine. */
export async function keepReported(id: string) {
  const [, ad] = await prisma.$transaction([
    prisma.tutorReport.deleteMany({ where: { adId: id } }),
    prisma.tutorAd.updateMany({ where: { id }, data: { hiddenAt: null } }),
  ]);
  return ad.count > 0;
}
