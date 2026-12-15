import type { Locale } from "../i18n/config";
import { newsCopy } from "./news-editions";

type Story = {slug: string; title: string; intro: string; sections: unknown};

// Compare a single edition at a time, including headings and classroom activities.
// Keep the source text (with vowels and accents) for display.
function fold(text: string, language: Locale) {
  return text.normalize("NFD").toLocaleLowerCase(language)
    .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0640\u064b-\u0652\u0670]/gu, "")
    .normalize("NFC").replace(/\s+/gu, " ").trim();
}

export function matchNews<T extends Story>(row: T, language: Locale, query: string): T | null {
  const story = newsCopy(row, language);
  if (!story || !query) return story;
  const needle = fold(query, language);
  if (!needle) return null;
  const matches = (s: string) => fold(s, language).includes(needle);
  if (matches(story.title) || matches(story.intro)) return story;
  if (!Array.isArray(story.sections)) return null;
  for (const part of story.sections) {
    if (typeof part?.text !== "string" || typeof part.heading !== "string") continue;
    if (matches(part.heading) || matches(part.text))
      return { ...story, intro: part.heading + " — " + part.text };
  }
  return null;
}
