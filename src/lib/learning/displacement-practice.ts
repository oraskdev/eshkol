import lessons from "./displacement-practice.json";

export function displacementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}
