import "server-only";
import { prisma } from "../db";
import { installPublicCatalogue, type Worksheet } from "./editorial-supplement";
import { installSolutions, type Exercise } from "./editorial-solutions";
import { reviewedWorksheetBand } from "./worksheet-age-review";
import type { Resource } from "./catalog";
let fingerprint = "";
export async function refreshEditorialLibrary() {
  const [revision, corrections, prints] = await Promise.all([
    prisma.editorialLearningUnit.aggregate({
      _count: true,
      _max: { updatedAt: true },
    }),
    prisma.editorialOpportunity.aggregate({
      where: { cluster: "historical-numerical-review", state: "CORRECTED" },
      _max: { assessedAt: true },
    }),
    prisma.editorialPrintable.aggregate({
      _count: true,
      _max: { publishedAt: true },
    }),
  ]);
  const version =
    revision._count +
    "-" +
    revision._max.updatedAt?.toISOString() +
    "-" +
    prints._count +
    "-" +
    prints._max.publishedAt?.toISOString() +
    "-" +
    corrections._max.assessedAt?.toISOString();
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
  for (const row of await prisma.editorialPrintable.findMany({
    select: { slug: true, worksheet: true, answers: true },
  })) {
    sheets.push(row.worksheet as unknown as Worksheet);
    keys[row.slug] = row.answers as unknown as Exercise[];
  }
  // Both snapshots are installed synchronously. Only the public metadata goes into the browser-facing catalogue.
  installPublicCatalogue({
    lessons,
    sheets: sheets.map((sheet) => {
      const band = reviewedWorksheetBand(sheet);
      return band === sheet.band ? sheet : { ...sheet, band };
    }),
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
