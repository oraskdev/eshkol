import { PDFiumLibrary } from "@hyzyla/pdfium";
import sharp from "sharp";
import { sectionsOf } from "@/lib/editorial/read";
import { worksheetPDF } from "@/lib/learning/pdf";
import { publicPrint } from "@/lib/learning/public-print";
import { findStudio } from "@/lib/learning/studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
let engine: Promise<PDFiumLibrary> | undefined;
const thumbs = new Map<string, Buffer>();
const pending = new Map<string, Promise<Buffer>>();

async function firstPage(pdf: Buffer) {
  engine ??= PDFiumLibrary.init().catch((error) => { engine = undefined; throw error; });
  const document = await (await engine).loadDocument(pdf);
  try {
    const page = document.getPage(0);
    try {
      const image = await page.render({ scale: 840 / page.getOriginalSize().originalWidth, colorSpace: "RGBA" });
      return await sharp(Buffer.from(image.data), {
        raw: { width: image.width, height: image.height, channels: 4 },
      }).webp({ quality: 83 }).toBuffer();
    } finally {
      page.close();
    }
  } finally {
    document.destroy();
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-z0-9-]{1,150}$/.test(key) || new URL(request.url).search)
    return new Response(null, { status: 404 });
  const { resource, sheet, article, exercises } = await publicPrint(key);
  const studio = findStudio(key);
  if (!resource && !studio) return new Response(null, { status: 404 });
  const version = key + ":" + (article?.updatedAt.toISOString() ?? "");
  let image = thumbs.get(version);
  if (!image) {
    let job = pending.get(version);
    if (!job) {
      if (pending.size >= 6) return new Response(null, { status: 503, headers: { "Retry-After": "2", "Cache-Control": "no-store" } });
      const pdf = studio
        ? worksheetPDF({ slug: key, title: studio.title, intro: studio.intro, subject: "", example: studio.preview, centers: [], band: studio.audience }, undefined, undefined, "/studio/" + studio.slug, { slug: studio.slug, theme: "garden" })
        : worksheetPDF(resource!, article ? { ...article, sections: sectionsOf(article.sections) } : undefined, exercises, sheet ? "/worksheets/" + sheet.slug : undefined);
      job = pdf.then(firstPage).then((result) => {
        if (thumbs.size >= 128) thumbs.delete(thumbs.keys().next().value!);
        thumbs.set(version, result);
        return result;
      }).finally(() => pending.delete(version));
      pending.set(version, job);
    }
    image = await job;
  }
  return new Response(new Uint8Array(image), { headers: {
    "Content-Type": "image/webp",
    "Cache-Control": article ? "public, max-age=0, must-revalidate" : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  } });
}
