import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { categories, type Section } from "../../src/lib/editorial/categories";
import { findResource } from "../../src/lib/learning/catalog";
import { readCatalog } from "./catalog";
import { CONTENT_LANGS, CONTENT_SCRIPT } from "../../src/lib/i18n/config";

const folder = "content/magazine/editions";
const header = z
  .object({
    mode: z.enum(["expand", "create"]),
    slug: z.string().regex(/^[a-z0-9-]{1,68}$/),
    category: z.enum(Object.keys(categories) as [string, ...string[]]),
    resource: z.string(),
    title: z.string().optional(),
    intro: z.string().optional(),
    sources: z
      .array(
        z.object({
          url: z.url().startsWith("https://"),
          retrieved: z.iso.date(),
        }),
      )
      .max(8)
      .optional(),
    // Arabic guides for Arabic-speaking students, Russian guides for Russian-speaking students
    // and new immigrants (olim), and their teachers and parents.
    lang: z.enum(CONTENT_LANGS).optional(),
  })
  .strict();
const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 16);

export function readEditions(dir = folder) {
  const catalog = new Map(readCatalog().map((r) => [r.slug, r]));
  const titles = new Set([...catalog.values()].map((r) => r.title));
  const paragraphs = new Set(
    [...catalog.values()].flatMap((r) => [
      r.intro,
      ...r.sections.map((s) => s.text),
    ]),
  );
  return readdirSync(dir)
    .filter((f) => f.endsWith(".txt"))
    .sort()
    .map((file) => {
      const text = readFileSync(dir + "/" + file, "utf8").trim();
      const [first, ...lines] = text.split(/\r?\n/);
      const h = header.parse(JSON.parse(first));
      const base = catalog.get(h.slug);
      if (
        file !== h.slug + ".txt" ||
        !findResource(h.resource) ||
        (h.mode === "expand") !== Boolean(base) ||
        (base && base.category !== h.category) ||
        (!base &&
          (!h.title ||
            !h.intro ||
            titles.has(h.title) ||
            paragraphs.has(h.intro)))
      )
        throw Error("Invalid editorial destination " + file);
      if (h.title) titles.add(h.title);
      if (h.intro) paragraphs.add(h.intro);
      if (lines.length < 8 || lines.length % 2)
        throw Error("Incomplete edition " + file);
      const sections: Section[] = [...(base?.sections ?? [])];
      for (let i = 0; i < lines.length; i += 2) {
        const heading = lines[i],
          body = lines[i + 1];
        if (
          // Headings are written in the edition's language, never in Hebrew for another language.
          !(h.lang ? CONTENT_SCRIPT[h.lang] : /[א-ת]/).test(heading) ||
          (h.lang && /[א-ת]/.test(heading)) ||
          sections.some((s) => s.heading === heading) ||
          body.split(/\s+/).length < 25 ||
          paragraphs.has(body)
        )
          throw Error("Invalid or repeated section " + file);
        paragraphs.add(body);
        sections.push({ heading, text: body });
      }
      return {
        slug: h.slug,
        base: base?.version,
        data: {
          title: base?.title ?? h.title!,
          intro: base?.intro ?? h.intro!,
          sections,
          category: h.category,
          resource: h.resource,
          origin: "KitaAlef",
          channel: "magazine",
          evidence: h.sources ?? [],
          version: "edition-" + digest(text + (base?.version ?? "")),
        },
      };
    });
}

// The seed publisher preserves the edition prefix. The receipt and article change commit together.
export async function publishEditions(db: PrismaClient, now = new Date()) {
  if (process.env.KITA_GUIDE_QUEUE === "off") return [];
  const editions = readEditions();
  const receipts = await db.editorialOpportunity.findMany({
    where: { cluster: "reviewed-edition" },
    select: { key: true, reason: true },
  });
  const versions = new Map(receipts.map((r) => [r.key, r.reason]));
  const published: string[] = [];
  for (const { slug, base, data } of editions) {
    const key = "edition-" + slug;
    if (versions.get(key) === data.version) continue;
    const applied = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(648733)::text`;
      if (
        (
          await tx.editorialSetting.findUnique({
            where: { key: "auto-publish" },
          })
        )?.enabled === false
      )
        return false;
      const receipt = await tx.editorialOpportunity.findUnique({
        where: { key },
      });
      if (receipt?.reason === data.version) return false;
      const prior = await tx.publication.findUnique({ where: { slug } });
      if (
        (prior &&
          (prior.status !== "PUBLISHED" ||
            prior.channel !== "magazine" ||
            (prior.version !== base && prior.version !== receipt?.reason))) ||
        (!prior && (base || receipt)) ||
        (await tx.editorialRevision.count({ where: { slug } }))
      )
        return false;
      if (prior) {
        const updated = await tx.publication.updateMany({
          where: { slug, version: prior.version, status: "PUBLISHED" },
          data: {
            ...data,
            evidence: data.evidence.length ? data.evidence : undefined,
          },
        });
        if (!updated.count) return false;
      } else
        await tx.publication.create({
          data: { ...data, slug, status: "PUBLISHED", publishedAt: now },
        });
      const audit = {
        query: data.title,
        cluster: "reviewed-edition",
        state: "PUBLISHED",
        reason: data.version,
        canonical: "/magazine/" + slug,
        source: folder + "/" + slug + ".txt",
        assessedAt: now,
      };
      await tx.editorialOpportunity.upsert({
        where: { key },
        update: audit,
        create: { key, ...audit },
      });
      return true;
    });
    if (applied) published.push(slug);
  }
  if (published.length)
    console.log("Editorial editions published", JSON.stringify(published));
  return published;
}
