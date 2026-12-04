import "server-only";
import { publicationAction } from "@/lib/editorial/read";
import { findResource } from "./catalog";
import { editorialSolutions } from "./editorial-solutions";
import { findWorksheet } from "./worksheet-catalog";
import answerBank from "./worksheet-answers.json";

// Both the protected original and its thumbnail use the public publication catalogue.
export async function publicPrint(key: string) {
  const sheet = findWorksheet(key);
  const article = await publicationAction(key);
  const resource = article
    ? { slug: key, title: article.title, intro: article.intro, subject: "", example: "", centers: [], band: "" }
    : sheet
      ? { slug: key, title: sheet.title, intro: sheet.intro, method: sheet.method, subject: sheet.topic, example: sheet.preview, centers: [], band: sheet.band }
      : findResource(key);
  const exercises = sheet
    ? answerBank[sheet.slug as keyof typeof answerBank] ?? editorialSolutions().answers[sheet.slug]
    : undefined;
  return { sheet, article, resource, exercises };
}
