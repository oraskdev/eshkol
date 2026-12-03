import type { PrismaClient } from "@prisma/client";
import { createHash } from "node:crypto";
import { sendEmail } from "../../src/lib/email";
export async function weeklyDigest(db: PrismaClient, now = new Date()) {
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.EMAIL_FROM ||
    process.env.KITA_DIGEST === "off"
  )
    return;
  const local = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jerusalem",
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  if (
    local.find((x) => x.type === "weekday")?.value !== "Fri" ||
    Number(local.find((x) => x.type === "hour")?.value) < 9
  )
    return;
  const week = now.toISOString().slice(0, 10),
    start = new Date(+now - 7 * 86400000);
  const stories = await db.publication.findMany({
    where: { status: "PUBLISHED", publishedAt: { gte: start, lte: now } },
    orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
    take: 3,
    select: { title: true, channel: true, slug: true },
  });
  if (!stories.length) return;
  const subs = await db.learningSubscription.findMany({
    where: {
      account: { verifiedAt: { not: null } },
      deliveries: {
        none: {
          week,
          OR: [
            { state: "SENT" },
            { attempts: { gte: 3 } },
            { leaseUntil: { gt: now } },
          ],
        },
      },
    },
    orderBy: { accountId: "asc" },
    take: 10,
    include: { account: { select: { email: true } } },
  });
  const origin = "https://kitaalef.com";
  for (const sub of subs) {
    const key = { week, accountId: sub.accountId },
      where = { accountId_week: key };
    await db.digestDelivery.upsert({
      where,
      create: { ...key, state: "READY", leaseUntil: new Date(0) },
      update: {},
    });
    const claim = await db.digestDelivery.updateMany({
      where: {
        ...key,
        state: { not: "SENT" },
        leaseUntil: { lte: now },
        attempts: { lt: 3 },
      },
      data: {
        state: "SENDING",
        leaseUntil: new Date(+now + 30 * 60000),
        attempts: { increment: 1 },
      },
    });
    if (!claim.count) continue;
    if (
      !(await db.learningSubscription.findUnique({
        where: { accountId: sub.accountId },
      }))
    )
      continue;
    const text = stories
      .map((s) => s.title + "\n" + origin + "/" + s.channel + "/" + s.slug)
      .join("\n\n");
    const providerKey = createHash("sha256")
      .update(sub.stopCode + week)
      .digest("hex");
    const sent = await sendEmail(
      sub.account.email,
      "השבוע ב־KitaAlef",
      "המדריכים והעדכונים השבועיים",
      text,
      {
        label: "ביטול הרשמה לדיוור",
        url: origin + "/learning-account/unsubscribe#token=" + sub.stopCode,
      },
      "learning",
      providerKey,
    );
    await db.digestDelivery.updateMany({
      where: key,
      data: {
        state: sent ? "SENT" : "RETRY",
        sentAt: sent ? new Date() : null,
      },
    });
  }
}
