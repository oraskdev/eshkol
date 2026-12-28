import "server-only";
import { createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";
import { utmToken } from "@/lib/growth/signals";
import { checkAd, type AdError } from "./ad";
import { mailLocale, type TutorMail } from "./mail";
import { LIMITS, REJECT_REASONS, type Grade, type RejectReason, type Subject, type TutorAdData } from "./options";

export const CONSENT_VERSION = "tutor-ad-2026-12";
/** The total is shown to the public only from this many approved tutors. */
export const PUBLIC_COUNT_FROM = 10;

type Account = { id: string; email: string; verifiedAt: Date | null };
type Tx = Prisma.TransactionClient;
const data = (v: Prisma.JsonValue | null) => v as unknown as TutorAdData | null;
const store = (v: TutorAdData) => v as unknown as Prisma.InputJsonValue;

/** Keyed, so a leaked table does not reveal which addresses opted out. */
export function optOutFingerprint(contact: string) {
  const key = process.env.SESSION_SECRET || "dev-only-insecure-secret";
  return createHmac("sha256", key).update("tutor-opt-out:" + contact.trim().toLowerCase()).digest("hex");
}
async function deleteAd(tx: Tx, ad: { id: string; contactEmail: string | null; contactPhone: string | null }) {
  await tx.tutorAd.deleteMany({ where: { id: ad.id } });
  const contact = ad.contactEmail ?? ad.contactPhone;
  if (contact) await tx.tutorOptOut.createMany({ data: [{ fingerprint: optOutFingerprint(contact) }], skipDuplicates: true });
}

/** An imported ad belongs to whoever proves they own its e-mail address. */
export async function claimImported(account: Account) {
  if (!account.verifiedAt) return;
  await prisma.tutorAd.updateMany({ where: { ownerId: null, contactEmail: account.email.toLowerCase() }, data: { ownerId: account.id } });
}

export type MyAd = { id: string; status: string; reason: string | null; ad: TutorAdData; live: boolean };
export async function myAds(account: Account): Promise<MyAd[]> {
  await claimImported(account);
  const rows = await prisma.tutorAd.findMany({ where: { ownerId: account.id }, orderBy: { createdAt: "asc" } });
  return rows.flatMap((r) => {
    const ad = data(r.draft) ?? data(r.live);
    return ad ? [{ id: r.id, status: r.status, reason: r.reason, ad, live: !!r.live }] : [];
  });
}

export type SubmitResult = { status: 201 | 400 | 403 | 404 | 429; error?: AdError | "consent" | "limit" };
/** The checks that need no account, so a tutor fixes the form before opening one. */
export function precheck(input: unknown): { ad: TutorAdData; error?: undefined } | { ad?: undefined; error: AdError | "consent" } {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const checked = checkAd(b.ad);
  if (checked.error) return checked;
  return b.adult === true && b.accurate === true && b.consent === true ? checked : { error: "consent" };
}
/**
 * Saves a new ad or an edit for review. An unverified account may save, but its ad
 * stays out of the review queue until the e-mail address is confirmed.
 */
export async function submitAd(account: Account, input: unknown): Promise<SubmitResult> {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const checked = precheck(b);
  if (!checked.ad) return { status: 400, error: checked.error };
  const draft = store(checked.ad);
  const common = {
    draft, status: "PENDING", reason: null, locale: mailLocale(b.locale), openingNotice: b.openingNotice === true,
    consentVersion: CONSENT_VERSION, consentAt: new Date(), consentMethod: "form",
  };
  return prisma.$transaction(async (tx) => {
    // Same lock as account deletion, so an ad can never outlive its account and the limit holds.
    const [locked] = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "LearningAccount" WHERE id=${account.id} FOR UPDATE`;
    if (!locked) return { status: 403 } as const;
    if (typeof b.id === "string" && b.id) {
      const { count } = await tx.tutorAd.updateMany({ where: { id: b.id, ownerId: account.id }, data: { ...common, revision: { increment: 1 } } });
      return { status: count ? 201 : 404 } as const;
    }
    if ((await tx.tutorAd.count({ where: { ownerId: account.id } })) >= LIMITS.ads) return { status: 429, error: "limit" } as const;
    await tx.tutorAd.create({ data: { ...common, ownerId: account.id, channel: utmToken(b.channel) || null } });
    return { status: 201 } as const;
  });
}

export async function removeMyAd(account: Account, id: unknown) {
  if (typeof id !== "string") return false;
  return prisma.$transaction(async (tx) => {
    const ad = await tx.tutorAd.findFirst({ where: { id, ownerId: account.id }, select: { id: true, contactEmail: true, contactPhone: true } });
    if (ad) await deleteAd(tx, ad);
    return !!ad;
  });
}

const validToken = (token: unknown): token is string => typeof token === "string" && /^[\w-]{43}$/.test(token);
/** The private link in the import notice: shows what is stored. */
export async function adByToken(token: unknown) {
  if (!validToken(token)) return null;
  const row = await prisma.tutorAd.findUnique({ where: { manageToken: hashToken(token) }, select: { draft: true, live: true, contactPhone: true } });
  const ad = row && (data(row.draft) ?? data(row.live));
  return ad ? { ad, byPhone: !!row.contactPhone } : null;
}
export async function removeByToken(token: unknown) {
  if (!validToken(token)) return false;
  return prisma.$transaction(async (tx) => {
    const ad = await tx.tutorAd.findUnique({ where: { manageToken: hashToken(token) }, select: { id: true, contactEmail: true, contactPhone: true } });
    if (ad) await deleteAd(tx, ad);
    return !!ad;
  });
}
/** A tutor who was added with a phone number moves the ad to an account; from then on parents write by e-mail. */
export async function claimByToken(account: Account, token: unknown) {
  if (!validToken(token) || !account.verifiedAt) return false;
  const { count } = await prisma.tutorAd.updateMany({ where: { manageToken: hashToken(token), ownerId: null, contactEmail: null }, data: { ownerId: account.id, contactPhone: null } });
  return count > 0;
}
/** Part of account deletion: an import that was never claimed holds the same address. */
export async function deleteTutorDataFor(tx: Tx, accountId: string, email: string) {
  const ads = await tx.tutorAd.findMany({ where: { OR: [{ ownerId: accountId }, { contactEmail: email.toLowerCase() }] }, select: { id: true, contactEmail: true, contactPhone: true } });
  for (const ad of ads) await deleteAd(tx, ad);
}

/** Approved tutors, without accounts labelled as tests. */
const approved = { live: { not: Prisma.AnyNull }, hiddenAt: null, OR: [{ ownerId: null }, { owner: { qaSynthetic: false } }] } satisfies Prisma.TutorAdWhereInput;
/** What parents may see: approved, and an imported tutor has already been told about the ad. */
export const shown = { AND: [approved, { OR: [{ contactEmail: null, contactPhone: null }, { ownerId: { not: null } }, { noticeAt: { not: null } }] }] } satisfies Prisma.TutorAdWhereInput;
export const teaches = (path: "subjects" | "grades" | "places" | "langs", keys: string[]) =>
  ({ OR: keys.map((k) => ({ live: { path: [path], array_contains: [k] } })) }) satisfies Prisma.TutorAdWhereInput;
/** Approved ads that teach one of the subjects to one of the grades. */
export async function approvedMatching(subjects: Subject[], grades: Grade[], take = 300) {
  const rows = await prisma.tutorAd.findMany({
    where: { AND: [shown, teaches("subjects", subjects), teaches("grades", grades)] },
    select: { id: true, live: true }, orderBy: { id: "asc" }, take,
  });
  return rows.map((r) => ({ id: r.id, ad: data(r.live)! }));
}
export const approvedCount = () => prisma.tutorAd.count({ where: approved });
export async function publicTutorCount() {
  const n = await prisma.tutorAd.count({ where: shown }).catch(() => 0);
  return n >= PUBLIC_COUNT_FROM ? n : null;
}

const waiting = { status: "PENDING", OR: [{ ownerId: null }, { owner: { verifiedAt: { not: null } } }] } satisfies Prisma.TutorAdWhereInput;
export const waitingCount = () => prisma.tutorAd.count({ where: waiting });
export async function reviewQueue(take = 50) {
  const rows = await prisma.tutorAd.findMany({ where: waiting, orderBy: { updatedAt: "asc" }, take });
  return rows.flatMap((r) => (r.draft ? [{ id: r.id, revision: r.revision, draft: data(r.draft)!, live: data(r.live), imported: !!(r.contactEmail ?? r.contactPhone), updatedAt: r.updatedAt }] : []));
}
export async function approvedAds(skip = 0, take = 50) {
  const rows = await prisma.tutorAd.findMany({ where: { live: { not: Prisma.AnyNull } }, orderBy: [{ approvedAt: "desc" }, { id: "asc" }], skip, take });
  return rows.map((r) => ({ id: r.id, live: data(r.live)!, imported: !!(r.contactEmail ?? r.contactPhone), approvedAt: r.approvedAt }));
}
type TutorTotals = {
  accounts: number;
  verifiedAccounts: number;
  approvedAccounts: number;
  listings: number;
  unclaimed: number;
  live: number;
  firstGrade: number;
  pending: number;
  unverified: number;
  returned: number;
  imported: number;
  noticesLeft: number;
};

// Current inventory only. An edit can be pending while the previous version is live.
// Count accounts in Postgres so no owner identifiers leave the aggregate query.
export async function tutorTotals() {
  const [totals] = await prisma.$queryRaw<TutorTotals[]>`
    WITH inventory AS (
      SELECT ad."ownerId", ad.status, a."verifiedAt" IS NOT NULL AS verified,
        ad.live IS NOT NULL AND ad.live <> 'null'::jsonb AND ad."hiddenAt" IS NULL AS approved,
        ad.live->'subjects' @> '["first-grade"]'::jsonb AS first_grade,
        ad."contactEmail" IS NOT NULL OR ad."contactPhone" IS NOT NULL AS imported,
        ad."contactEmail" IS NOT NULL AND ad."noticeAt" IS NULL AS needs_notice
      FROM "TutorAd" ad
      LEFT JOIN "LearningAccount" a ON a.id = ad."ownerId"
      WHERE ad."ownerId" IS NULL OR a."qaSynthetic" = false
    )
    SELECT
      count(DISTINCT "ownerId")::int AS accounts,
      count(DISTINCT "ownerId") FILTER (WHERE verified)::int AS "verifiedAccounts",
      count(DISTINCT "ownerId") FILTER (WHERE approved)::int AS "approvedAccounts",
      count(*)::int AS listings,
      count(*) FILTER (WHERE "ownerId" IS NULL)::int AS unclaimed,
      count(*) FILTER (WHERE approved)::int AS live,
      count(*) FILTER (WHERE approved AND first_grade)::int AS "firstGrade",
      count(*) FILTER (WHERE status = 'PENDING' AND ("ownerId" IS NULL OR verified))::int AS pending,
      count(*) FILTER (WHERE status = 'PENDING' AND "ownerId" IS NOT NULL AND NOT verified)::int AS unverified,
      count(*) FILTER (WHERE status = 'REJECTED')::int AS returned,
      count(*) FILTER (WHERE imported)::int AS imported,
      count(*) FILTER (WHERE needs_notice)::int AS "noticesLeft"
    FROM inventory
  `;
  return totals;
}

const recipient = { id: true, revision: true, draft: true, live: true, locale: true, contactEmail: true, owner: { select: { email: true } } } satisfies Prisma.TutorAdSelect;
type Decided = Prisma.TutorAdGetPayload<{ select: typeof recipient }>;
function mailFor(row: Decided, kind: TutorMail["kind"], reason?: string): TutorMail | null {
  const to = row.owner?.email ?? row.contactEmail, ad = data(row.draft) ?? data(row.live);
  return to && ad ? { to, locale: mailLocale(row.locale), name: ad.name, kind, reason, key: `tutor-${row.id}-${row.revision}-${kind}` } : null;
}

/** Decides exactly the text the reviewer saw: a newer edit makes the decision fail. Returns the e-mail to send. */
export async function decideAd(id: string, revision: number, decision: "approve" | "reject", reason?: string): Promise<{ ok: boolean; mail?: TutorMail | null }> {
  if (decision === "reject" && !(reason && reason in REJECT_REASONS)) return { ok: false };
  return prisma.$transaction(async (tx) => {
    const row = await tx.tutorAd.findFirst({ where: { AND: [{ id, revision }, waiting] }, select: recipient });
    if (!row?.draft) return { ok: false };
    const { count } = await tx.tutorAd.updateMany({
      where: { id, revision, status: "PENDING" },
      data: decision === "approve"
        ? { live: row.draft as Prisma.InputJsonValue, draft: Prisma.DbNull, status: "APPROVED", reason: null, approvedAt: new Date(), hiddenAt: null }
        : { status: "REJECTED", reason },
    });
    // The reviewer has just read the text, so earlier reports are settled.
    if (count && decision === "approve") await tx.tutorReport.deleteMany({ where: { adId: id } });
    return count ? { ok: true, mail: mailFor(row, decision === "approve" ? "approved" : "rejected", reason) } : { ok: false };
  });
}
/** Takes an approved ad off the board. The tutor keeps the text and may fix and resend it. */
export async function takeDownAd(id: string, reason: string): Promise<{ ok: boolean; mail?: TutorMail | null }> {
  if (!(reason in REJECT_REASONS)) return { ok: false };
  return prisma.$transaction(async (tx) => {
    const row = await tx.tutorAd.findFirst({ where: { id, live: { not: Prisma.AnyNull } }, select: recipient });
    if (!row) return { ok: false };
    await tx.tutorReport.deleteMany({ where: { adId: id } });
    await tx.tutorAd.update({ where: { id }, data: { live: Prisma.DbNull, draft: (row.draft ?? row.live) as Prisma.InputJsonValue, status: "REJECTED", reason: reason as RejectReason, hiddenAt: null, revision: { increment: 1 } } });
    return { ok: true, mail: mailFor(row, "removed", reason) };
  });
}
export { data as adData, store as adJson };
