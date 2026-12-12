import fractions from "./fraction-practice.json";
import graphs from "./grade-three-graph-practice.json";
import perimeter from "./grade-three-perimeter-practice.json";
import area from "./grade-three-area-practice.json";
import gradeThree from "./grade-three-measurement-practice.json";
import displacement from "./displacement-practice.json";
import scales from "./scale-practice.json";
import time from "./time-practice.json";

const lessons = { ...fractions, ...displacement, ...scales, ...time, ...gradeThree, ...area, ...perimeter, ...graphs };

export function measurementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}
