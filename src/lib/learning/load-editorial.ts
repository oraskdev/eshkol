import "server-only";
import { prisma } from "../db";
import { installPublicCatalogue, type Worksheet } from "./editorial-supplement";
import { installSolutions, type Exercise } from "./editorial-solutions";
import type { Resource } from "./catalog";
let fingerprint = "";
export async function refreshEditorialLibrary() {
  const revision = await prisma.editorialLearningUnit.aggregate({
    _count: true,
    _max: { updatedAt: true },
  });
  const version =
    revision._count + "-" + revision._max.updatedAt?.toISOString();
  if (version === fingerprint) return;
  const rows = await prisma.editorialLearningUnit.findMany({
    orderBy: { slug: "asc" },
    select: {
      slug: true,
      lesson: true,
      worksheets: true,
      practice: true,
      answers: true,
    },
  });
  const lessons: Resource[] = [],
    sheets: Worksheet[] = [];
  const keys: Record<string, Exercise[]> = {},
    practice: Record<string, string[]> = {};
  for (const row of rows) {
    lessons.push(row.lesson as unknown as Resource);
    sheets.push(...(row.worksheets as unknown as Worksheet[]));
    practice[row.slug] = row.practice as string[];
    Object.assign(keys, row.answers);
  }
  // Both snapshots are installed synchronously. Only the public metadata goes into the browser-facing catalogue.
  installPublicCatalogue({
    lessons,
    sheets,
    canonicals: [
      ...lessons.map((r) => "/learn/" + r.slug),
      ...sheets.map((s) => "/worksheets/" + s.slug),
    ],
  });
  installSolutions({ answers: keys, practice });
  fingerprint = version;
}
export async function startEditorialLibrary() {
  async function poll() {
    try {
      await refreshEditorialLibrary();
    } catch {
      console.warn("Editorial library refresh deferred");
    }
    setTimeout(poll, 20000).unref();
  }
  await poll();
}
