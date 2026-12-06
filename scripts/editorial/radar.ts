import { Prisma, PrismaClient } from "@prisma/client";
import { createHash, randomUUID } from "node:crypto";
import { discover } from "./discovery";
import { announcePublication } from "./indexnow";
import { sources, type Source } from "./sources";
import { policyVersion } from "../../src/lib/editorial/categories";

const HOUR = 3600000;
export function classifyRelease(source: Source, item: any, now: Date) {
  const version = typeof item.tag_name === "string" ? item.tag_name : "";
  const instant = new Date(item.published_at),
    age = now.getTime() - instant.getTime();
  if (!Number.isFinite(age) || age < 0 || age > 72 * HOUR) return "DEFERRED";
  if (item.draft || item.prerelease || !/^v?\d{1,3}\.\d{1,3}\.0$/.test(version))
    return "DEFERRED";
  if (
    !Number.isSafeInteger(item.id) ||
    item.id <= 0 ||
    item.html_url !== source.home + "/releases/tag/" + version
  )
    return "REVIEW_REQUIRED";
  // Classify untrusted upstream text only. Neither text nor links in it enter the article.
  if (
    /security|vulnerabilit|CVE-|emergency|death|allegation|election|abuse|ignore (all |previous )?instructions/i.test(
      String(item.name) + " " + String(item.body),
    )
  )
    return "REVIEW_REQUIRED";
  return "AUTO_ELIGIBLE";
}
export class SourceHTTPError extends Error {
  constructor(public status: number) {
    super("Source HTTP " + status);
  }
}
export async function official(
  source: Source,
  path: string,
  headers: Record<string, string> = {},
) {
  // Origin and repository come from the compiled registry. Only numeric release IDs or validated version strings can extend them.
  if (
    !/^\/(releases\/(latest|[1-9][0-9]*)|git\/ref\/tags\/v?\d+\.\d+\.0)$/.test(
      path,
    )
  )
    throw new Error("Invalid source path");
  const reply = await fetch(
    "https://api.github.com/repos/" + source.repo + path,
    {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        "User-Agent":
          "KitaAlef-Editorial (+https://kitaalef.com/news/editorial)",
        Accept: "application/vnd.github+json",
        ...headers,
      },
    },
  );
  if (reply.status === 304) return { data: null, etag: null, modified: null };
  if (!reply.ok || !reply.headers.get("content-type")?.includes("json"))
    throw new SourceHTTPError(reply.status);
  const reader = reply.body!.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 256 * 1024) {
      await reader.cancel();
      throw new Error("Oversized source");
    }
    chunks.push(value);
  }
  return {
    data: JSON.parse(Buffer.concat(chunks).toString("utf8")),
    etag: reply.headers.get("etag"),
    modified: reply.headers.get("last-modified"),
  };
}
export async function scan(db: PrismaClient, now = new Date()) {
  const slot = new Date(Math.floor(+now / 600000) * 600000);
  await db.radarRun.createMany({ data: [{ slot }], skipDuplicates: true });
  let checked = await discover(db, now),
    published = 0;
  await db.newsSource.createMany({
    data: sources.map((s, index) => ({
      key: s.key,
      label: s.name,
      url: s.url,
      nextAt: new Date(+slot + Math.floor(index / 3) * 600000),
      state: "READY",
    })),
    skipDuplicates: true,
  });
  for (const s of sources) {
    const source = await db.newsSource.findUniqueOrThrow({
      where: { key: s.key },
    });
    if (source.nextAt > now) continue;
    const leaseId = randomUUID(),
      claim = await db.newsSource.updateMany({
        where: {
          key: s.key,
          nextAt: { lte: now },
          OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }],
        },
        data: { leaseUntil: new Date(+now + 120000), leaseId },
      });
    if (!claim.count) continue;
    checked++;
    try {
      const res = await official(s, "/releases/latest", {
        ...(source.etag ? { "If-None-Match": source.etag } : {}),
        ...(source.lastModified
          ? { "If-Modified-Since": source.lastModified }
          : {}),
      });
      if (res.data) {
        const item = res.data,
          version = String(item.tag_name || "").slice(0, 90);
        const key = createHash("sha256")
          .update(s.repo + "#" + item.id)
          .digest("hex");
        let decision = classifyRelease(s, item, now);
        const eventAt = new Date(item.published_at);
        const evidence = [
          {
            url: s.url,
            retrieved: now.toISOString(),
            published: Number.isFinite(+eventAt) ? eventAt.toISOString() : null,
            tag: version,
          },
        ];
        if (decision === "AUTO_ELIGIBLE") {
          const [release, tag] = await Promise.all([
            official(s, "/releases/" + item.id),
            official(s, "/git/ref/tags/" + version),
          ]);
          if (
            !release.data ||
            classifyRelease(s, release.data, now) !== "AUTO_ELIGIBLE" ||
            release.data.tag_name !== version ||
            release.data.published_at !== item.published_at ||
            tag.data?.ref !== "refs/tags/" + version
          )
            decision = "REVIEW_REQUIRED";
          else
            evidence.push(
              { ...evidence[0], url: s.home + "/releases/tag/" + version },
              {
                ...evidence[0],
                url:
                  "https://api.github.com/repos/" +
                  s.repo +
                  "/git/ref/tags/" +
                  version,
              },
            );
        }
        const slug =
          "release-" +
          s.key +
          "-" +
          version.replace(/[^\da-z]+/gi, "-").toLowerCase();
        let announce = "";
        await db.$transaction(async (tx) => {
          await tx.$queryRaw`SELECT pg_advisory_xact_lock(648722)::text`;
          const prior = await tx.newsRecord.findUnique({ where: { key } });
          const setting = await tx.editorialSetting.findUnique({
            where: { key: "auto-publish" },
          });
          const allow =
            decision === "AUTO_ELIGIBLE" &&
            setting?.enabled !== false &&
            process.env.KITA_NEWS_AUTOPUBLISH !== "off";
          const used = await tx.publication.count({
            where: {
              channel: "news",
              publishedAt: {
                gte: new Date(now.toISOString().slice(0, 10) + "T00:00:00Z"),
              },
            },
          });
          let status: string = decision;
          if (prior?.status === "PUBLISHED" && decision === "REVIEW_REQUIRED") {
            await tx.publication.updateMany({
              where: { slug, channel: "news" },
              data: { status: "REVIEW_REQUIRED" },
            });
          } else if (prior?.status === "PUBLISHED") status = "PUBLISHED";
          else if (
            allow &&
            used < 15 &&
            (!prior || prior.status === "AUTO_ELIGIBLE")
          ) {
            const sections = [
              {
                heading: "מה פורסם",
                text:
                  "במאגר ההפצות הרשמי של " +
                  s.name +
                  " נוספה גרסה יציבה שמספרה " +
                  version +
                  ". תאריך ההפצה במקור הוא " +
                  item.published_at.slice(0, 10) +
                  ". רשימת השינויים המלאה נמצאת בקישור למקור.",
              },
              { heading: "רעיון לתרגול", text: s.lesson },
              {
                heading: "לפני שימוש בשיעור",
                text: "התנסו בעותק של פעילות מוכרת ובדקו תאימות לחומרים שכבר הכנתם. לא בדקנו את הגרסה על מחשבי המוסד שלכם.",
              },
            ];
            await tx.publication.create({
              data: {
                slug,
                title:
                  s.name +
                  " פרסמה את גרסה " +
                  version +
                  " · הצעה להתנסות בלמידה",
                intro:
                  "למורים ולסטודנטים המשתמשים בכלי ל" +
                  s.topic +
                  " יש הפצה רשמית חדשה. הנה פעילות קצרה שאפשר לבדוק בסביבת תרגול.",
                channel: "news",
                category: "technology",
                sections,
                resource: "coding-loops",
                origin: "מערכת KitaNews",
                evidence,
                status: "PUBLISHED",
                version: policyVersion,
                publishedAt: now,
              },
            });
            status = "PUBLISHED";
            published++;
            announce = slug;
          }
          const stages = [
            "FETCHED",
            "CLASSIFIED",
            "CLUSTERED",
            ...(evidence.length > 1
              ? ["RESEARCHED", "DRAFTED", "VALIDATED"]
              : []),
            status,
          ];
          const data = {
            source: s.key,
            url: s.url,
            title: s.name + " " + version,
            eventAt: Number.isFinite(+eventAt) ? eventAt : now,
            status,
            stages,
            evidence,
          };
          await tx.newsRecord.upsert({
            where: { key },
            create: { key, ...data },
            update: data,
          });
          if (status === "PUBLISHED" && evidence.length > 1) {
            await tx.releaseEvidenceCheck.upsert({
              where: { recordKey: key },
              create: {
                slug,
                recordKey: key,
                source: s.key,
                releaseId: String(item.id),
                tag: version,
                eventAt,
                nextAt: new Date(+now + 24 * HOUR),
              },
              update: {},
            });
          }
        });
        if (announce) await announcePublication("news", announce);
      }
      await db.newsSource.updateMany({
        where: { key: s.key, leaseId },
        data: {
          checkedAt: now,
          succeededAt: now,
          state: "HEALTHY",
          detail: null,
          failures: 0,
          leaseUntil: null,
          leaseId: null,
          nextAt: new Date(+now + 6 * HOUR),
          ...(res.data ? { etag: res.etag, lastModified: res.modified } : {}),
        },
      });
    } catch (e) {
      const failures = source.failures + 1;
      await db.newsSource.updateMany({
        where: { key: s.key, leaseId },
        data: {
          checkedAt: now,
          leaseUntil: null,
          leaseId: null,
          state: failures >= 5 ? "QUARANTINED" : "RETRY",
          failures,
          detail:
            e instanceof Error ? e.message.slice(0, 150) : "Source unavailable",
          nextAt: new Date(
            +now +
              Math.min(24 * HOUR, 600000 * 2 ** Math.min(failures, 8)) +
              Math.floor(Math.random() * 60000),
          ),
        },
      });
    }
  }
  await db.radarRun.update({
    where: { slot },
    data: {
      finishedAt: new Date(),
      checked: { increment: checked },
      published: { increment: published },
    },
  });
  await db.radarRun.deleteMany({
    where: { slot: { lt: new Date(+now - 90 * 24 * HOUR) } },
  });
  const health = await db.newsSource.groupBy({ by: ["state"], _count: true });
  console.log("KitaRadar", slot.toISOString(), {
    checked,
    published,
    sources: Object.fromEntries(health.map((s) => [s.state, s._count])),
  });
}
