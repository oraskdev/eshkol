/** Grade landing pages: "/worksheets/grades/<slug>" for kindergarten and grades 1–12. */
export const GRADE_PAGES = [
  { slug: "kindergarten", band: "גן", name: "לגן" },
  { slug: "1", band: "א", name: "לכיתה א׳" },
  { slug: "2", band: "ב", name: "לכיתה ב׳" },
  { slug: "3", band: "ג", name: "לכיתה ג׳" },
  { slug: "4", band: "ד", name: "לכיתה ד׳" },
  { slug: "5", band: "ה", name: "לכיתה ה׳" },
  { slug: "6", band: "ו", name: "לכיתה ו׳" },
  { slug: "7", band: "ז", name: "לכיתה ז׳" },
  { slug: "8", band: "ח", name: "לכיתה ח׳" },
  { slug: "9", band: "ט", name: "לכיתה ט׳" },
  { slug: "10", band: "י", name: "לכיתה י׳" },
  { slug: "11", band: "יא", name: "לכיתה י״א" },
  { slug: "12", band: "יב", name: "לכיתה י״ב" },
] as const;
export type GradePage = (typeof GRADE_PAGES)[number];
export const gradePath = (g: GradePage) => "/worksheets/grades/" + g.slug;
export const findGradePage = (slug: string) => GRADE_PAGES.find((g) => g.slug === slug);

/** Hanukkah hub: anything whose title or intro is about the holiday. */
export const HANUKKAH = /חנוכ|סביבון|סופגני|מכבי|חשמונא|פך השמן|פך שמן/;

/** Subject-by-grade pages: "/worksheets/grades/<grade>/<subject>", only where enough sheets exist. */
export const SPACE_GRADES = ["4", "5", "6"] as const;
export const GRADE_SUBJECTS = [
  { slug: "math", label: "מתמטיקה", phrase: (g: string) => (/^(גן|[א-ו])$/.test(g) ? "בחשבון" : "במתמטיקה") },
  { slug: "hebrew", label: "עברית", phrase: () => "בעברית" },
  { slug: "english", label: "אנגלית", phrase: () => "באנגלית" },
  { slug: "science", label: "מדעים", phrase: () => "במדעים" },
  { slug: "geometry", label: "גאומטריה", phrase: () => "בגאומטריה" },
  { slug: "geography", label: "גאוגרפיה", phrase: () => "בגאוגרפיה" },
  { slug: "physics", label: "פיזיקה", phrase: () => "בפיזיקה" },
  { slug: "astronomy", label: "אסטרונומיה", phrase: () => "באסטרונומיה" },
  { slug: "chemistry", label: "כימיה", phrase: () => "בכימיה" },
  { slug: "road-safety", label: "בטיחות בדרכים", phrase: () => "בנושא בטיחות בדרכים" },
  { slug: "hebrew-calendar", label: "לוח השנה", phrase: () => "בנושא לוח השנה העברי", grades: ["7", "8", "9"] },
  { slug: "civics", label: "אזרחות", phrase: () => "באזרחות", grades: ["5", "6"] },
  { slug: "space-science", label: "מדע וחלל", phrase: () => "במדע וחלל", grades: SPACE_GRADES },
  { slug: "study-skills", label: "מיומנויות למידה", phrase: () => "במיומנויות למידה", grades: ["4", "5", "6", "7", "8", "9", "10", "11", "12"] },
  { slug: "statistics", label: "סטטיסטיקה", phrase: () => "בסטטיסטיקה וקריאת דיאגרמות", grades: ["4", "5", "6"] },
  { slug: "measurement", label: "מדידה וזמן", phrase: () => "במדידת אורך וזמן", grades: ["1"] },
  { slug: "holidays", label: "חגים ומועדים", phrase: () => "בנושא חגים ומועדים", grades: ["9"] },
  { slug: "biology", label: "ביולוגיה", phrase: () => "בביולוגיה" },
  { slug: "arabic", label: "ערבית", phrase: () => "בערבית" },
] as const;
export const MIN_SUBJECT_SHEETS = 8;
