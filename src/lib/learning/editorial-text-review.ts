import "server-only";
import snapshot from "./editorial-lesson-snapshot.json";
import questions from "./editorial-question-review.json";
import sheets from "./editorial-sheet-review.json";
import type { Resource } from "./catalog";
import type { Worksheet } from "./editorial-supplement";
import type { Exercise } from "./editorial-solutions";

// Reviewed text for the lessons and worksheets published from the editorial database.
// The pipeline that wrote them left factual errors, examples that did not fit and answer keys nobody
// had checked. Every lesson and worksheet listed here was read and corrected; public URLs, age bands
// and subjects do not change. Anything published later than this review is shown as stored.
type LessonText = Pick<Resource, "slug" | "title" | "intro" | "example" | "method" | "pitfall">;
type SheetReview = { title?: string; intro?: string; method?: string; items: Exercise[] };
const lessons = new Map((snapshot as LessonText[]).map((l) => [l.slug, l]));
const lessonQuestions = questions as Record<string, string[]>;
const sheetReviews = sheets as Record<string, SheetReview>;

export function withReviewedText(lesson: Resource): Resource {
  const text = lessons.get(lesson.slug);
  if (!text) return lesson;
  const { title, intro, example, method, pitfall } = text;
  return { ...lesson, title, intro, example, method, pitfall };
}

export const reviewedQuestion = (slug: string, stored: string[]) => lessonQuestions[slug] ?? stored;

export function withReviewedSheet(sheet: Worksheet): Worksheet {
  const review = sheetReviews[sheet.slug];
  if (!review) return sheet;
  return {
    ...sheet,
    title: review.title ?? sheet.title,
    intro: review.intro ?? sheet.intro,
    method: review.method ?? sheet.method,
    preview: review.items[0].prompt,
    ...(sheet.stages ? { stages: sheet.stages.map((s, i) => ({ ...s, prompt: review.items[i]?.prompt ?? s.prompt })) } : {}),
  };
}

export const reviewedAnswers = (slug: string, stored: Exercise[]) => sheetReviews[slug]?.items ?? stored;
