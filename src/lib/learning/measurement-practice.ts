import displacement from "./displacement-practice.json";
import scales from "./scale-practice.json";
import time from "./time-practice.json";

const lessons = { ...displacement, ...scales, ...time };

export function measurementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}
