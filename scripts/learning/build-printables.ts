import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { coloringPages } from "../../src/lib/learning/coloring";
import { worksheets } from "../../src/lib/learning/worksheet-catalog";
import { publicPrint } from "../../src/lib/learning/public-print";
import { worksheetPDF } from "../../src/lib/learning/pdf";
import { firstPage } from "../../src/lib/learning/print-raster";
import { printDirectory } from "../../src/lib/learning/print-cache";

async function buildPrintables() {
  sharp.cache(false);
  sharp.concurrency(1);
  await mkdir(printDirectory, { recursive: true });
  const keys = [...worksheets.map(sheet => "ws-" + sheet.slug), ...coloringPages.map(page => "color-" + page.slug)];
  async function prepare(key: string) {
    const { resource, exercises, canonicalPath } = await publicPrint(key);
    if (!resource || !canonicalPath) throw new Error("Missing printable source for " + key);
    const pdf = await worksheetPDF(resource, undefined, exercises, canonicalPath);
    // Both files reside outside Next's publicly served static directory.
    await writeFile(path.join(printDirectory, key + ".pdf"), pdf);
    return { key, pdf };
  }
  async function preview({ key, pdf }: Awaited<ReturnType<typeof prepare>>) {
    await writeFile(path.join(printDirectory, key + ".webp"), await firstPage(pdf));
  }

  // Overlap Sharp's asynchronous encoding with one PDF. Keep PDFium serial
  // and bound the number of originals in memory even on large catalogs.
  if (keys.length) {
    let current = await prepare(keys[0]);
    for (const key of keys.slice(1)) {
      const [, next] = await Promise.all([preview(current), prepare(key)]);
      current = next;
    }
    await preview(current);
  }
  console.log("Prepared protected originals and first-page previews for", keys.length, "printables.");
}

buildPrintables().catch(error => { console.error(error); process.exitCode = 1; });
