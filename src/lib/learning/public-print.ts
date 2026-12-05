import { findColoring, coloringTitle, coloringPrompt } from "./coloring";
import "server-only";
import { publicationAction } from "@/lib/editorial/read";
import { findResource } from "./catalog";
import { editorialSolutions } from "./editorial-solutions";
import { findWorksheet } from "./worksheet-catalog";
import answerBank from "./worksheet-answers.json";
import { arabicText } from "@/lib/i18n/config";

// Both the protected original and its thumbnail use the public publication catalogue.
export async function publicPrint(key: string) {
  const sheet = findWorksheet(key);
  const article = await publicationAction(key);
  const color = findColoring(key);
  const resource = color ? { slug:key, title:coloringTitle(color), intro:coloringPrompt(color), subject:"ציור", example:"", centers:[], band:"גן" } : article
    ? { slug: key, title: article.title, intro: article.intro, subject: "", example: "", centers: [], band: "", lang: arabicText(article.title) }
    : sheet
      ? { slug: key, title: sheet.title, intro: sheet.intro, method: sheet.method, subject: sheet.topic, example: sheet.preview, centers: [], band: sheet.band, lang: sheet.lang }
      : findResource(key);
  const exercises = sheet
    ? answerBank[sheet.slug as keyof typeof answerBank] ?? editorialSolutions().answers[sheet.slug]
    : undefined;
  return { sheet, article, resource, exercises, canonicalPath: sheet ? "/worksheets/" + sheet.slug : color ? "/coloring/" + color.slug : undefined };
}
