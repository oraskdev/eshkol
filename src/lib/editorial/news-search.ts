import { newsSkills } from "./news-skills";
import { activities } from "./news-activities";
import type { Locale } from "../i18n/config";
import { editionsFor, newsCopy } from "./news-editions";

type Story = {slug: string; title: string; intro: string; sections: unknown};

// Compare a single edition at a time, including headings and classroom activities.
// Keep the source text (with vowels and accents) for display.
function fold(text: string, language: Locale) {
  const normalized = text.normalize("NFD").toLocaleLowerCase(language)
    .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0640\u064b-\u0652\u0670]/gu, "")
    .normalize("NFC")
    .replace(/[٠-٩۰-۹]/gu, digit => String(digit.charCodeAt(0) & 15))
    .replace(/\bwi[\s\u2010\u2011-]*fi\b/gu, "wifi");
  // Keep decimal commas in Russian. Only remove separators between complete
  // groups of thousands, so a decimal or a date cannot become a different figure.
  const grouped = language === "ru"
    ? normalized.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/gu, "$1")
    : normalized.replace(/(\d)[,\u066c](?=\d{3}(?!\d))/gu, "$1");
  return grouped.replace(/\s+/gu, " ").trim();
}

export function matchNews<T extends Story>(row: T, language: Locale, query: string): T | null {
  const story = newsCopy(row, language);
  if (!story || !query) return story;
  const needle = fold(query, language);
  if (!needle) return null;
  const matches = (s: string) => fold(s, language).includes(needle);
  if (matches(story.title) || matches(story.intro)) return story;
  const activity = activities.find(item => item.slug === story.slug);
  if (activity) {
    const skill = newsSkills.find(group => group.anchors.includes(activity.anchor));
    const skillMatch = skill && fold(skill.copy[language][0], language) === needle;
    if ((skillMatch || matches(activity.title[language])) && editionsFor(row)) {
      return { ...story, intro: activity.title[language] };
    }
  }
  if (!Array.isArray(story.sections)) return null;
  for (const part of story.sections) {
    if (typeof part?.text !== "string" || typeof part.heading !== "string") continue;
    if (matches(part.heading) || matches(part.text))
      return { ...story, intro: part.heading + " — " + part.text };
  }
  return null;
}
