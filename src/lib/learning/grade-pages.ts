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
