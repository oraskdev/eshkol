export const categories = {
  kindergarten: ["הגן והגיל הרך", 40, "garden-week"],
  parents: ["הורים ומשפחה", 35, "study-plan"],
  teachers: ["הוראה בכיתה", 30, "digital-source"],
  elementary: ["בית הספר היסודי", 25, "number-bonds"],
  secondary: ["חטיבה ותיכון", 25, "linear-equations"],
  exams: ["בגרות ופסיכומטרי", 20, "triangle-area"],
  students: ["למידה אקדמית", 25, "weighted-grade"],
  holidays: ["חגים וחופשות", 20, "school-year"],
  technology: ["בינה מלאכותית וטכנולוגיה", 15, "digital-source"],
  enrichment: ["העשרה וסקרנות", 15, "science-observation"],
} as const;
export type Category = keyof typeof categories;
export const publicStatuses = ["PUBLISHED"] as const;
export type Section = { heading: string; text: string };
export const policyVersion = "2026-12-03.1";
