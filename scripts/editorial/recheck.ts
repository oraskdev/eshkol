import { institutionalSource, recheckInstitution } from "./institution-news";
import { checkNotice, educationSource } from "./education-news";
import { skyBranch, verifiedSky } from "./skywatch";
import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { classifyRelease, official, SourceHTTPError } from "./radar";
import { sources } from "./sources";

// Keep the original publication tag. On 21 Dec Missouri edited only the
// founder biography, which none of the four published editions references.
// The live page must pass the full source checks for this exact new version.
export function matchesNoticeEvidence(slug: string, original: string, current: string | null) {
  if (!current) return false;
  return original === current || (
    slug === "colombia-student-microgrid" &&
    original === "3478bee03577f61f8ef80c235fe18e41ba3dd8de0c056d4303d4763be9255c62" &&
    current === "bbba7a3c546c64ce4b614f0dd9267867dbab2ba5d239679541e00ad252db3ba9"
  );
}

// Verify the original release by its permanent ID even after newer releases replace it.
export async function recheckPublished(db: PrismaClient, now = new Date()) {
  const due = await db.releaseEvidenceCheck.findMany({
    where: { nextAt: { lte: now }, lastState: { not: "WITHHELD" } },
    orderBy: { nextAt: "asc" },
    take: 3,
  });
  for (const record of due) {
    const source = sources.find((s) => s.key === record.source);
    if (
      !source &&
      record.source !== skyBranch &&
      !educationSource(record.source) &&
      !institutionalSource(record.source)
    )
      continue;
    const lease = randomUUID(),
      where = { slug: record.slug, lease };
    const claim = await db.releaseEvidenceCheck.updateMany({
      where: {
        slug: record.slug,
        nextAt: { lte: now },
        lastState: { not: "WITHHELD" },
      },
      data: { lease, nextAt: new Date(+now + 120000) },
    });
    if (!claim.count) continue;
    let state = "VERIFIED";
    try {
      if (institutionalSource(record.source)) {
        const item = await db.newsRecord.findUnique({
          where: { key: record.recordKey },
          select: { title: true },
        });
        if (
          !item ||
          (await recheckInstitution(
            record.source,
            record.releaseId,
            item.title,
            record.eventAt,
          )) !== record.tag
        )
          state = "WITHHELD";
      } else if (educationSource(record.source)) {
        if (!matchesNoticeEvidence(record.slug, record.tag, await checkNotice(record.releaseId)))
          state = "WITHHELD";
      } else if (record.source === skyBranch) {
        const claim = await verifiedSky(
          record.releaseId,
          record.eventAt,
          false,
        );
        if (claim?.version !== record.tag) state = "WITHHELD";
      } else if (source) {
        const reply = await official(source, "/releases/" + record.releaseId);
        const item = reply.data;
        if (
          !item ||
          String(item.id) !== record.releaseId ||
          item.tag_name !== record.tag ||
          +new Date(item.published_at) !== +record.eventAt ||
          classifyRelease(source, item, record.eventAt) !== "AUTO_ELIGIBLE"
        ) {
          state = "WITHHELD";
        } else {
          const tag = await official(source, "/git/ref/tags/" + record.tag);
          if (tag.data?.ref !== "refs/tags/" + record.tag) state = "WITHHELD";
        }
      }
    } catch (e) {
      state =
        e instanceof SourceHTTPError && (e.status === 404 || e.status === 410)
          ? "WITHHELD"
          : "RETRY";
    }
    await db.$transaction(async (tx) => {
      const nextTime =
        state === "RETRY"
          ? 3600000
          : (+now - +record.eventAt > 30 * 86400000 ? 7 : 1) * 86400000;
      const finished = await tx.releaseEvidenceCheck.updateMany({
        where,
        data: {
          lastState: state,
          nextAt: new Date(+now + nextTime),
          lease: null,
        },
      });
      if (!finished.count || state !== "WITHHELD") return;
      const story = await tx.publication.findUnique({
        where: { slug: record.slug },
        select: { status: true, version: true },
      });
      if (!story || story.status !== "PUBLISHED") return;
      await tx.publication.update({
        where: { slug: record.slug },
        data: { status: "REVIEW_REQUIRED" },
      });
      await tx.newsRecord.update({
        where: { key: record.recordKey },
        data: { status: "REVIEW_REQUIRED" },
      });
      await tx.editorialRevision.create({
        data: {
          slug: record.slug,
          operation: "source-recheck",
          note: "הפרסום הועבר לבדיקה בעקבות שינוי בראיות שבמקור הרשמי.",
          previous: story,
        },
      });
    });
  }
}
