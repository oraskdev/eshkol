import { builtPrint } from "@/lib/learning/print-cache";
import { sectionsOf } from "@/lib/editorial/read";
import { worksheetPDF } from "@/lib/learning/pdf";
import { publicPrint } from "@/lib/learning/public-print";
import { findStudio } from "@/lib/learning/studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const thumbs = new Map<string, Buffer>();
const pending = new Map<string, Promise<Buffer>>();

export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-z0-9-]{1,150}$/.test(key) || new URL(request.url).search)
    return new Response(null, { status: 404 });
  const built = await builtPrint(key, "webp");
  if (built) return previewResponse(built, false);
  const { resource, canonicalPath, article, exercises } = await publicPrint(key);
  const studio = findStudio(key);
  if (!resource && !studio) return new Response(null, { status: 404 });
  const version = key + ":" + (article?.updatedAt.toISOString() ?? "");
  let image = thumbs.get(version);
  if (!image) {
    let job = pending.get(version);
    if (!job) {
      if (pending.size >= 2) return new Response(null, { status: 503, headers: { "Retry-After": "2", "Cache-Control": "no-store" } });
      const pdf = studio
        ? worksheetPDF({ slug: key, title: studio.title, intro: studio.intro, subject: "", example: studio.preview, centers: [], band: studio.audience }, undefined, undefined, "/studio/" + studio.slug, { slug: studio.slug, theme: "garden" })
        : worksheetPDF(resource!, article ? { ...article, sections: sectionsOf(article.sections) } : undefined, exercises, canonicalPath);
      job = pdf.then(async buffer => (await import("@/lib/learning/print-raster")).firstPage(buffer)).then((result) => {
        if (thumbs.size >= 32) thumbs.delete(thumbs.keys().next().value!);
        thumbs.set(version, result);
        return result;
      }).finally(() => pending.delete(version));
      pending.set(version, job);
    }
    image = await job;
  }
  return previewResponse(image, !!article);
}

function previewResponse(image: Buffer, revalidate: boolean) {
  return new Response(new Uint8Array(image), { headers: {
    "Content-Type": "image/webp",
    "Cache-Control": revalidate ? "public, max-age=0, must-revalidate" : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  } });
}
