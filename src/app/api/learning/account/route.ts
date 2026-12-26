import { after } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { sendAccountLink } from "@/lib/learning/account-links";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { hashPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { claimImported, deleteTutorDataFor } from "@/lib/tutors/ads";
import {
  learner,
  json,
  sameSiteJSON,
  learningCookie,
} from "@/lib/learning/access";
export async function GET() {
  const a = await learner();
  if (!a) return json({}, 401);
  await claimImported(a);
  const data = await prisma.learningAccount.findUnique({
    where: { id: a.id },
    select: {
      email: true,
      persona: true,
      verifiedAt: true,
      createdAt: true,
      consentVersion: true,
      items: true,
      plan: { select: { data: true } },
      contributions: {
        select: {
          material: true,
          status: true,
          createdAt: true,
          consent: true,
        },
      },
      tutorAds: {
        select: {
          draft: true,
          live: true,
          status: true,
          reason: true,
          createdAt: true,
          approvedAt: true,
          consentVersion: true,
          consentAt: true,
          consentMethod: true,
          openingNotice: true,
        },
      },
      tutorContacts: { select: { message: true, phone: true, createdAt: true } },
      tutorReports: { select: { reason: true, createdAt: true } },
      assigned: { select: { title: true, createdAt: true, expiresAt: true } },
      attempts: {
        select: {
          score: true,
          total: true,
          at: true,
          assignment: { select: { title: true } },
        },
      },
      events: { select: { slug: true, kind: true, at: true } },
      received: { select: { slug: true, at: true } },
    },
  });
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="KitaAlef-account.json"',
      "Cache-Control": "private,no-store",
    },
  });
}
export async function POST(req: Request) {
  if (!sameSiteJSON(req)) return json({}, 403);
  const b = await req.json().catch(() => null);
  if (!b) return json({}, 400);
  if (!rateLimit("learning-account:" + (await clientIp()), 60, 60000))
    return json({ error: "נסו שוב בעוד דקה." }, 429);
  if (b.mode === "unsubscribe") {
    if (typeof b.token !== "string" || b.token.length !== 43)
      return json({}, 400);
    await prisma.learningSubscription.deleteMany({
      where: { stopCode: b.token },
    });
    return json({ text: "ההרשמה לדיוור בוטלה." });
  }
  if (b.mode === "request-reset") {
    const email = String(b.email || "")
      .trim()
      .toLowerCase();
    const account = await prisma.learningAccount.findFirst({
      where: { email, passwordHash: { not: null } },
    });
    if (account)
      after(() => sendAccountLink(req, account, "reset").then(() => {}));
    return json({ text: "אם הכתובת משויכת לחשבון עם סיסמה, נשלח אליה קישור." });
  }
  if (b.mode === "redeem") {
    if (
      typeof b.token !== "string" ||
      b.token.length !== 43 ||
      !["reset", "verify", "delete"].includes(b.kind)
    )
      return json({ error: "קישור לא תקין." }, 400);
    if (
      b.kind === "reset" &&
      (typeof b.password !== "string" ||
        b.password.length < 8 ||
        Buffer.byteLength(b.password) > 72)
    )
      return json(
        { error: "יש להזין סיסמה בת 8 תווים לפחות ועד 72 בתים." },
        400,
      );
    const hash = hashToken(b.token),
      link = await prisma.learningAccountLink.findUnique({
        where: { token: hash },
      });
    if (!link || link.kind !== b.kind || link.expiresAt <= new Date())
      return json({ error: "הקישור פג. בקשו קישור חדש." }, 400);
    const password = b.kind === "reset" ? await hashPassword(b.password) : null;
    const ok = await prisma.$transaction(async (tx) => {
      const claimed = await tx.learningAccountLink.deleteMany({
        where: { token: hash, expiresAt: { gt: new Date() } },
      });
      if (!claimed.count) return false;
      const where = { id: link.accountId };
      if (b.kind === "delete") {
        await tx.$queryRaw`SELECT id FROM "LearningAccount" WHERE id=${link.accountId} FOR UPDATE`;
        const community = await tx.learningContribution.findMany({
          where: { ownerId: link.accountId, status: "APPROVED" },
          select: { id: true },
        });
        await tx.publication.deleteMany({
          where: { slug: { in: community.map((c) => "community-" + c.id) } },
        });
        const { email } = await tx.learningAccount.findUniqueOrThrow({
          where,
          select: { email: true },
        });
        await deleteTutorDataFor(tx, link.accountId, email);
        await tx.learningAccount.delete({ where });
      } else {
        await tx.learningAccount.update({
          where,
          data: {
            verifiedAt: new Date(),
            ...(password ? { passwordHash: password } : {}),
          },
        });
        if (password)
          await tx.learningSession.deleteMany({
            where: { accountId: link.accountId },
          });
        await tx.learningAccountLink.deleteMany({
          where: { accountId: link.accountId, kind: b.kind },
        });
      }
      return true;
    });
    if (!ok) return json({ error: "הקישור כבר נוצל." }, 400);
    if (b.kind === "delete" || password)
      (await cookies()).delete(learningCookie);
    return json({
      text:
        b.kind === "verify"
          ? "האימייל אומת."
          : b.kind === "delete"
            ? "חשבון הלמידה נמחק."
            : "הסיסמה נשמרה. אפשר להתחבר מתוך הפעילות.",
    });
  }
  const a = await learner();
  if (!a) return json({}, 401);
  if (b.mode === "newsletter") {
    if (!a.verifiedAt || typeof b.enabled !== "boolean")
      return json({ error: "יש לאמת את האימייל לפני הרשמה לדיוור." }, 400);
    if (b.enabled)
      await prisma.learningSubscription.upsert({
        where: { accountId: a.id },
        create: {
          accountId: a.id,
          stopCode: newToken(),
          version: "weekly-2026-12",
        },
        update: {},
      });
    else
      await prisma.learningSubscription.deleteMany({
        where: { accountId: a.id },
      });
    return json({ ok: true });
  }
  if (b.mode === "receive") {
    if (!a.verifiedAt || typeof b.enabled !== "boolean")
      return json({ error: "נדרש אימייל מאומת." }, 400);
    await prisma.learningAccount.update({
      where: { id: a.id },
      data: { receiveResources: b.enabled, shareCode: newToken() },
    });
    return json({ ok: true });
  }
  if (b.mode === "verify" || b.mode === "delete") {
    const ok = await sendAccountLink(req, a, b.mode);
    return json(
      ok
        ? { text: "קישור אישור נשלח לאימייל שלך." }
        : {
            error:
              "הקישור לא נשלח. אפשר לנסות מאוחר יותר או לפנות ל־Sales@kitaalef.com.",
          },
      ok ? 200 : 503,
    );
  }
  return json({}, 400);
}
