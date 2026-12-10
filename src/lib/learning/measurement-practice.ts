import displacement from "./displacement-practice.json";
import scales from "./scale-practice.json";

const lessons = { ...displacement, ...scales };

export function measurementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}
