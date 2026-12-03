import { editorialSolutions } from "@/lib/learning/editorial-solutions";
import { findStudio, validTheme } from "@/lib/learning/studio";
import { validFileTicket } from "@/lib/learning/file-tickets";
import { findWorksheet } from "@/lib/learning/worksheet-catalog";
import answerBank from "@/lib/learning/worksheet-answers.json";
import { teachingExport, annualICS } from "@/lib/learning/exports";
import { buildSheet } from "@/lib/learning/math-sheet";
import { publicationAction, sectionsOf } from "@/lib/editorial/read";
import { learner, json } from "@/lib/learning/access";
import { findResource } from "@/lib/learning/catalog";
import { worksheetPDF } from "@/lib/learning/pdf";
import { rateLimit } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const account = await learner();
  if (!account) return json({ error: "authentication_required" }, 401);
  const u = new URL(req.url);
  if (!validFileTicket(account.id, u.searchParams))
    return json(
      { error: "קישור ההורדה פג. אפשר לבקש קובץ חדש בעמוד המשאב." },
      403,
    );
  const key = u.searchParams.get("slug") || "",
    sheet = findWorksheet(key),
    article = await publicationAction(key),
    r = article
      ? {
          slug: key,
          title: article.title,
          intro: article.intro,
          subject: "",
          example: "",
          centers: [],
          band: "",
        }
      : sheet
        ? {
            slug: key,
            title: sheet.title,
            intro: sheet.intro,
            method: sheet.method,
            subject: sheet.topic,
            example: sheet.preview,
            centers: [],
            band: sheet.band,
          }
        : findResource(key);
  const studio = findStudio(key);
  if (studio) {
    const theme = u.searchParams.get("theme");
    if (!validTheme(theme)) return json({}, 400);
    if (!rateLimit("learning-pdf:" + account.id, 30, 60000))
      return json({}, 429);
    const doc = await worksheetPDF(
      {
        slug: key,
        title: studio.title,
        intro: studio.intro,
        subject: "",
        example: studio.preview,
        centers: [],
        band: studio.audience,
      },
      undefined,
      undefined,
      "/studio/" + studio.slug,
      { slug: studio.slug, theme },
    );
    return new Response(new Uint8Array(doc), {
      headers: {
        "Content-Type": "application/pdf",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, noarchive",
        "Content-Disposition":
          'attachment; filename="KitaAlef-' + studio.slug + '.pdf"',
      },
    });
  }
  if (!r) return json({}, 404);
  if (!rateLimit("learning-pdf:" + account.id, 30, 60000)) return json({}, 429);
  const format = u.searchParams.get("format");
  if (format) {
    if (
      article ||
      sheet ||
      !["png", "pptx", ...(key === "school-year" ? ["ics"] : [])].includes(
        format,
      )
    )
      return json({}, 400);
    const data =
      format === "ics"
        ? annualICS()
        : new Uint8Array(await teachingExport(r, format as "png" | "pptx"));
    return new Response(data, {
      headers: {
        "Content-Type":
          format === "ics"
            ? "text/calendar; charset=utf-8"
            : format === "png"
              ? "image/png"
              : "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition":
          'attachment; filename="KitaAlef-' + key + "." + format + '"',
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, noarchive",
      },
    });
  }
  let exercises:
    { prompt: string; answer: string | number; why: string }[] | undefined =
    sheet ? answerBank[sheet.slug as keyof typeof answerBank] ?? editorialSolutions().answers[sheet.slug] : undefined;
  if (u.searchParams.has("seed")) {
    try {
      exercises = buildSheet(
        key,
        Number(u.searchParams.get("seed")),
        Number(u.searchParams.get("count")),
        Number(u.searchParams.get("level")),
      );
    } catch {
      return json({}, 400);
    }
  }
  return new Response(
    new Uint8Array(
      await worksheetPDF(
        r,
        article
          ? { ...article, sections: sectionsOf(article.sections) }
          : undefined,
        exercises,
        sheet ? "/worksheets/" + sheet.slug : undefined,
      ),
    ),
    {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          (u.searchParams.get("mode") === "print" ? "inline" : "attachment") +
          '; filename="KitaAlef-' +
          r.slug +
          '.pdf"',
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, noarchive",
      },
    },
  );
}
