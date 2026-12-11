import area from "./grade-three-area-practice.json";
import gradeThree from "./grade-three-measurement-practice.json";
import displacement from "./displacement-practice.json";
import scales from "./scale-practice.json";
import time from "./time-practice.json";

const lessons = { ...displacement, ...scales, ...time, ...gradeThree, ...area };

export function measurementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}
