import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";
import { localePath, splitLocale } from "../src/lib/i18n/config";
import { ALL_AR, ALL_EN, ALL_RU, CHROME_AR, CHROME_EN, CHROME_RU } from "../src/lib/i18n/dict";
import { gradeLabel } from "../src/lib/i18n/grades";

const req = (path: string, cookie?: string) =>
  new NextRequest("https://kitaalef.com" + path, { headers: cookie ? { cookie } : {} });

it("splits and builds language paths", () => {
  expect(splitLocale("/ar/learn/x")).toEqual(["ar", "/learn/x"]);
  expect(splitLocale("/en")).toEqual(["en", "/"]);
  expect(splitLocale("/arabic")).toEqual([null, "/arabic"]);
  expect(splitLocale("/ru/x")).toEqual(["ru", "/x"]);
  expect(splitLocale("/ru")).toEqual(["ru", "/"]);
  expect(splitLocale("/russian")).toEqual([null, "/russian"]);
  expect(localePath("ru", "/russian")).toBe("/ru/russian");
  expect(localePath("en", "/")).toBe("/en");
  expect(localePath("ar", "/learn")).toBe("/ar/learn");
  expect(localePath("he", "/learn")).toBe("/learn");
});

it("serves /ar pages from the Hebrew routes, tells the page its language and remembers it", () => {
  const res = proxy(req("/ar/learn"));
  expect(res.headers.get("x-middleware-rewrite")).toBe("https://kitaalef.com/learn");
  expect(res.headers.get("x-middleware-request-x-kita-locale")).toBe("ar");
  expect(res.headers.get("x-middleware-request-x-kita-path")).toBe("/learn");
  expect(res.cookies.get("kita_locale")?.value).toBe("ar");
});

it("serves /ru pages from the Hebrew routes in Russian, left to right", async () => {
  const res = proxy(req("/ru/learn"));
  expect(res.headers.get("x-middleware-rewrite")).toBe("https://kitaalef.com/learn");
  expect(res.headers.get("x-middleware-request-x-kita-locale")).toBe("ru");
  expect(res.cookies.get("kita_locale")?.value).toBe("ru");
  const remembered = proxy(req("/worksheets", "kita_locale=ru"));
  expect(remembered.headers.get("x-middleware-request-x-kita-locale")).toBe("ru");
  expect(proxy(req("/ru/admin")).headers.get("location")).toBe("https://kitaalef.com/login");
  const { dirOf, OG_LOCALE, LOCALE_NAMES, isTranslated } = await import("../src/lib/i18n/config");
  expect(dirOf("ru")).toBe("ltr");
  expect(OG_LOCALE.ru).toBe("ru_RU");
  expect(LOCALE_NAMES.ru).toBe("Русский");
  expect(isTranslated("/russian")).toBe(true);
});

it("translates every Arabic string into Russian too, with the same placeholders and no Hebrew", () => {
  expect(Object.keys(ALL_RU).sort()).toEqual(Object.keys(ALL_AR).sort());
  expect(Object.keys(CHROME_RU).sort()).toEqual(Object.keys(CHROME_AR).sort());
  expect(Object.values(ALL_RU).filter((v) => !v.trim() || /[֐-׿]/.test(v))).toEqual([]);
  for (const k of Object.keys(ALL_RU)) for (const ph of k.match(/\{\w+\}/g) ?? []) expect(ALL_RU[k], k).toContain(ph);
  // Most strings are written in Cyrillic (a few are names such as "KitaAlef" or dates).
  const cyrillic = Object.values(ALL_RU).filter((v) => /[А-Яа-яЁё]/.test(v)).length;
  expect(cyrillic / Object.keys(ALL_RU).length).toBeGreaterThan(0.97);
});

it("translates the Russian hub for new immigrants into every language", () => {
  const src = readFileSync("src/app/russian/page.tsx", "utf8");
  const keys = [...src.matchAll(/"([^"\n]*[֐-׿][^"\n]*)"/g)].map((m) => m[1]);
  expect(keys.length).toBeGreaterThan(15);
  expect(keys.filter((k) => !ALL_AR[k] || !ALL_EN[k] || !ALL_RU[k])).toEqual([]);
});

it("translates the tutors pages, their messages and the e-mail confirmation page into every language", async () => {
  const { tutorDict } = await import("../src/lib/i18n/dict/tutors");
  const { GRADE_LETTERS } = await import("../src/lib/tutors/options");
  const literals = (files: string[]) => files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/"([^"\n]*[֐-׿][^"\n]*)"/g)].map((m) => m[1])).filter((k) => !(GRADE_LETTERS as readonly string[]).includes(k));
  // The join form gets only the tutors dictionary, so everything it can show must be in that file.
  const form = literals([
    "src/app/tutors/page.tsx", "src/app/tutors/join/page.tsx", "src/app/tutors/manage/page.tsx",
    "src/components/tutors/TutorJoin.tsx", "src/components/tutors/TutorManage.tsx", "src/components/tutors/AdView.tsx", "src/components/tutors/LessonTutors.tsx", "src/components/tutors/Account.tsx", "src/components/tutors/TutorContact.tsx",
    "src/components/tutors/Facts.tsx", "src/components/tutors/Board.tsx", "src/app/tutors/[id]/page.tsx", "src/lib/tutors/options.ts",
    "src/lib/tutors/mail.ts", "src/lib/learning/account-links.ts", "src/app/api/learning/auth/route.ts", "src/app/api/learning/oauth/route.ts",
  ]);
  expect(form.length).toBeGreaterThan(150);
  // Translated with the page frame, and "מורה" and "הורה" are stored values that are never shown.
  const frame = new Set(["נתיב ניווט", "בית", "דפי עבודה", "חיפוש", "הכול", "מורה", "הורה"]);
  for (const locale of ["ar", "en", "ru"] as const)
    expect(form.filter((k) => !tutorDict(locale)[k] && !frame.has(k)), locale).toEqual([]);
  const page = literals(["src/app/learning-account/[kind]/page.tsx"]);
  expect(page.filter((k) => !ALL_AR[k] || !ALL_EN[k] || !ALL_RU[k])).toEqual([]);
  const redeem = readFileSync("src/components/learning/AccountPrivacy.tsx", "utf8").split("export function RedeemLink")[1];
  const labels = [...redeem.matchAll(/"([^"\n]*[֐-׿][^"\n]*)"/g)].map((m) => m[1]);
  expect(labels.filter((k) => !CHROME_AR[k] || !CHROME_EN[k] || !CHROME_RU[k])).toEqual([]);
});

it("keeps the remembered language on unprefixed links and ignores a forged header", () => {
  const res = proxy(new NextRequest("https://kitaalef.com/learn", { headers: { cookie: "kita_locale=en", "x-kita-locale": "ar" } }));
  expect(res.headers.get("x-middleware-request-x-kita-locale")).toBe("en");
  const plain = proxy(new NextRequest("https://kitaalef.com/learn", { headers: { "x-kita-locale": "ar" } }));
  expect(plain.headers.get("x-middleware-request-x-kita-locale")).toBeNull();
});

it("returns to Hebrew from /he and still guards private zones behind a language prefix", () => {
  const he = proxy(req("/he/worksheets", "kita_locale=ar"));
  expect(he.headers.get("location")).toBe("https://kitaalef.com/worksheets");
  expect(he.headers.get("set-cookie")).toMatch(/kita_locale=;/);
  expect(proxy(req("/ar/admin")).headers.get("location")).toBe("https://kitaalef.com/login");
});

it("translates every visible homepage, menu and footer string into both languages", () => {
  const files = ["src/app/page.tsx", "src/components/learning/PortalNav.tsx", "src/components/marketing/SiteFrame.tsx"];
  const keys = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bt\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => m[1]));
  // Data strings rendered through t(variable) on the homepage and in the menu.
  const data = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/"([^"]*[֐-׿][^"]*)"/g)].map((m) => m[1]));
  const missing = [...keys, ...data].filter((k) => /[֐-׿]/.test(k) && (!ALL_AR[k] || !ALL_EN[k]));
  expect(missing).toEqual([]);
});

it("translates every visible string of the lesson library and the section pages into both languages", async () => {
  const { allResources, centers } = await import("../src/lib/learning/catalog");
  const { instruments } = await import("../src/lib/learning/tool-catalog");
  const { worksheetEntries } = await import("../src/lib/learning/worksheet-filters");
  const { puzzleIndex } = await import("../src/lib/learning/puzzle-index");
  const { schoolVacations } = await import("../src/lib/school-vacations");
  const directory = (await import("../src/lib/learning/council-directory.json")).default;
  const files = [
    "src/app/learn/page.tsx",
    "src/app/[section]/page.tsx",
    "src/components/learning/Hub.tsx",
    "src/components/learning/LibrarySearch.tsx",
    "src/components/learning/Catalog.tsx",
  ];
  const src = files.map((f) => readFileSync(f, "utf8"));
  // t("…") literals, including ones Prettier splits over several lines.
  const keys = src.flatMap((s) => [...s.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)",?\s*\)/g)].map((m) => m[1]));
  const literals = src.flatMap((s) => [...s.matchAll(/"([^"]*[֐-׿][^"]*)"/g)].map((m) => m[1]));
  // Hebrew literals that readers of another language never see: link URLs with Hebrew paths
  // and the grade prefix used only on the Hebrew branch of bandName().
  const notShown = new Set([
    "https://www.perach.org.il/על-המלגה",
    "https://www.perach.org.il/איתור-מסגרת-למלגה",
    "https://academic-secretary.huji.ac.il/לוח-שנה-אקדמי",
    "כיתה ",
  ]);
  // Data the pages render through t(value): section names, filter values, breaks and regions.
  // Age bands and grades go through bandLabel()/gradeLabel() instead.
  const data = [
    ...Object.values(centers).flat(),
    ...allResources().map((r) => r.subject),
    ...worksheetEntries().flatMap((w) => [...w.subjects, ...w.levels]),
    ...instruments.map((tool) => tool.group),
    ...puzzleIndex.map((p) => p[3]),
    ...schoolVacations.map((v) => v.name),
    ...directory.map((r) => r.region),
    "אקדמיה",
    "גן",
  ];
  const missing = [...new Set([...keys, ...literals, ...data])].filter(
    (k) => /[֐-׿]/.test(k) && !notShown.has(k) && (!ALL_AR[k] || !ALL_EN[k]),
  );
  expect(missing).toEqual([]);
  for (const k of Object.keys(ALL_AR).filter((k) => k.includes("{")))
    for (const ph of k.match(/\{\w+\}/g) ?? []) expect(ALL_AR[k] + ALL_EN[k]).toContain(ph);
});

it("ships client strings in the chrome dictionary and never leaves Hebrew in a translation", () => {
  for (const k of ["תפריט האתר", "שפת האתר", "הגדרות עוגיות"]) expect(CHROME_AR[k] && CHROME_EN[k]).toBeTruthy();
  const hebrew = Object.values({ ...ALL_AR, ...ALL_EN }).filter((v) => /[֐-׿]/.test(v));
  expect(hebrew).toEqual([]);
  expect(Object.keys(ALL_AR).sort()).toEqual(Object.keys(ALL_EN).sort());
});

it("names grades in each language", () => {
  expect(gradeLabel("ג", "he")).toBe("כיתה ג׳");
  expect(gradeLabel("יא", "he")).toBe("כיתה י״א");
  expect(gradeLabel("יא", "ar")).toBe("الصف 11");
  expect(gradeLabel("ב", "en")).toBe("Grade 2");
  expect(gradeLabel("יב", "ru")).toBe("Класс 12");
});

it("names age bands in each language", async () => {
  const { bandLabel } = await import("../src/lib/i18n/grades");
  expect(bandLabel("א׳–ג׳", "ar")).toBe("الصفوف 1–3");
  expect(bandLabel("י׳–י״ב", "en")).toBe("Grades 10–12");
  expect(bandLabel("ז׳–ט׳", "en")).toBe("Grades 7–9");
  expect(bandLabel("גן 5–6", "ar")).toBe("الروضة (5–6)");
  expect(bandLabel("א׳–ג׳", "he")).toBe("א׳–ג׳");
  expect(bandLabel("ד׳–ו׳", "ru")).toBe("Классы 4–6");
  expect(bandLabel("גן 3–4", "ru")).toBe("Детский сад (3–4)");
});

/** t("...") keys, quoted Hebrew literals and bare Hebrew JSX text in a source file. */
function hebrewIn(file: string) {
  const src = readFileSync(file, "utf8");
  const he = (s: string) => /[֐-׿]/.test(s);
  return {
    keys: [...src.matchAll(/\bt\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => m[1]).filter(he),
    literals: [...src.matchAll(/"([^"\n]*[֐-׿][^"\n]*)"/g)].map((m) => m[1]),
    jsxText: [...src.matchAll(/>([^<>{}"]*[֐-׿][^<>{}"]*)</g)].map((m) => m[1].trim()),
  };
}

it("translates the worksheet catalogue, coloring and games pages into both languages", async () => {
  const { worksheetEntries, worksheetOptions, worksheetSubjectsForBand } = await import("../src/lib/learning/worksheet-filters");
  const { allResources, centers } = await import("../src/lib/learning/catalog");
  const { coloringCategories } = await import("../src/lib/learning/coloring");
  const { puzzleIndex } = await import("../src/lib/learning/puzzle-index");
  const { bandLabel } = await import("../src/lib/i18n/grades");
  // Pages whose every visible Hebrew string is translated.
  const full = [
    "src/app/worksheets/page.tsx",
    "src/app/worksheets/collections/grade-1/english/page.tsx",
    "src/app/coloring/page.tsx",
    "src/app/coloring/[slug]/page.tsx",
    "src/app/games/page.tsx",
    "src/app/games/[slug]/page.tsx",
    "src/components/learning/WorksheetFinder.tsx",
  ];
  // Shared components where only the worksheet and games parts are translated here.
  const partial = ["src/components/learning/Hub.tsx", "src/components/learning/Catalog.tsx"];
  // Hebrew that Arabic and English readers never see: filter values in URLs and comparisons,
  // the Hebrew-only grade prefix, and schema.org fields describing the Hebrew coloring sheet.
  const notShown = new Set(["א", "אנגלית", "חשבון", "גן", "כיתה ", "דף צביעה"]);
  const entries = worksheetEntries();
  const options = worksheetOptions(entries);
  // Data rendered through t(variable): subjects, levels, topics, categories, hub titles and
  // the bands that bandLabel cannot name ("גן", "אקדמיה"); single grades go through gradeLabel.
  const data = [
    ...entries.flatMap((w) => [...w.subjects, ...w.levels]),
    ...["", ...options.bands].flatMap((b) => worksheetSubjectsForBand(entries, b, allResources())),
    ...options.levels,
    ...allResources().map((r) => r.subject),
    ...coloringCategories,
    ...puzzleIndex.map((p) => p[3]),
    ...centers.worksheets,
    ...centers.games,
    ...options.bands.filter((b) => !/^[א-ת]{1,2}[׳״]?$/.test(b) && bandLabel(b, "en") === b),
  ];
  const all = [
    ...full.map(hebrewIn).flatMap((f) => [...f.keys, ...f.literals, ...f.jsxText]),
    ...partial.flatMap((f) => hebrewIn(f).keys),
    ...data,
  ].filter((k) => !notShown.has(k));
  const missing = [...new Set(all)].filter((k) => !ALL_AR[k] || !ALL_EN[k]);
  expect(missing).toEqual([]);
});

it("ships the print, preview and action labels in the chrome dictionary", async () => {
  const { labels, personas } = await import("../src/lib/learning/catalog");
  const { studioThemes } = await import("../src/lib/learning/studio");
  const files = [
    "src/components/learning/ResourceActions.tsx",
    "src/components/learning/PrintPreview.tsx",
    "src/components/learning/PreviewImage.tsx",
    "src/components/learning/WorksheetPeek.tsx",
    "src/components/learning/WorksheetAgeSubject.tsx",
  ];
  const all = [
    ...files.map(hebrewIn).flatMap((f) => [...f.keys, ...f.literals, ...f.jsxText]),
    // Action names, personas and studio themes are rendered through t(variable).
    ...Object.values(labels),
    ...personas,
    ...Object.values(studioThemes),
  ];
  const missing = [...new Set(all)].filter((k) => !CHROME_AR[k] || !CHROME_EN[k]);
  expect(missing).toEqual([]);
});

it("keeps Arabic action labels on an Arabic page for a Hebrew reader", async () => {
  const { translate } = await import("../src/lib/i18n/config");
  expect(translate(CHROME_AR, "הדפסה")).not.toMatch(/[֐-׿]/);
  expect(translate(CHROME_AR, "תצוגה מקדימה")).not.toMatch(/[֐-׿]/);
});

it("translates the magazine, news, calendars, tools and info pages into both languages", () => {
  const files = [
    "src/app/magazine/page.tsx",
    "src/app/magazine/[slug]/page.tsx",
    "src/app/magazine/category/[category]/page.tsx",
    "src/app/news/page.tsx",
    "src/app/news/[slug]/page.tsx",
    "src/app/news/editorial/page.tsx",
    "src/components/editorial/Archive.tsx",
    "src/components/editorial/Story.tsx",
    "src/app/calendars/[slug]/page.tsx",
    "src/app/tools/page.tsx",
    "src/app/tools/[slug]/page.tsx",
    "src/app/about/page.tsx",
    "src/app/accessibility/page.tsx",
    "src/app/cookies/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/terms/page.tsx",
    "src/app/custom-apps/page.tsx",
    // Category and channel names, rendered through t(variable).
    "src/lib/editorial/categories.ts",
    "src/lib/editorial/read.ts",
  ];
  // Hebrew structured data (schema.org JSON-LD, inLanguage "he") that readers never see.
  const notVisible = new Set(["אפליקציה אישית לכיתה לוועדי הורים", "מרחב כיתתי דיגיטלי", "ועדי כיתה וצוותי חינוך"]);
  const hebrew = /[֐-׿]/;
  const strings = files.flatMap((f) => {
    const src = readFileSync(f, "utf8");
    // Every double-quoted literal: t("...") / tr("...") keys and data labels.
    const literals = [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]);
    // Bare Hebrew JSX text left outside t() would show up here and fail.
    const jsxText = [...src.matchAll(/(?<![=-])>([^<>{}"]*)(?=[<{])/g)].map((m) => m[1].trim()).filter((s) => hebrew.test(s));
    return [...literals, ...jsxText];
  });
  const missing = strings.filter((k) => hebrew.test(k) && !notVisible.has(k) && (!ALL_AR[k] || !ALL_EN[k]));
  expect(missing).toEqual([]);
  // The operator's name is rendered through t(OPERATOR).
  expect(ALL_AR["כיתה אלף קום"] && ALL_EN["כיתה אלף קום"]).toBeTruthy();
});

it("tells pages whether the language came from the URL prefix or a saved choice, and ignores a forged source", () => {
  expect(proxy(req("/ar/learn")).headers.get("x-middleware-request-x-kita-locale-source")).toBe("prefix");
  expect(proxy(req("/learn", "kita_locale=en")).headers.get("x-middleware-request-x-kita-locale-source")).toBe("cookie");
  const forged = new NextRequest("https://kitaalef.com/learn/ar-kg-tally-marks-five", {
    headers: { "x-kita-locale-source": "prefix", "x-kita-locale": "en" },
  });
  const res = proxy(forged);
  expect(res.headers.get("x-middleware-request-x-kita-locale-source")).toBeNull();
  expect(res.headers.get("x-middleware-request-x-kita-locale")).toBeNull();
});

it("finds the content language of Arabic and Russian lessons and worksheets from their canonical path", async () => {
  const { contentLangOfPath } = await import("../src/lib/i18n/content-frame");
  expect(contentLangOfPath("/learn/ar-kg-tally-marks-five")).toBe("ar");
  expect(contentLangOfPath("/learn/ru-hundreds-tens-ones-place")).toBe("ru");
  expect(contentLangOfPath("/worksheets/tally-five-wa1")).toBe("ar");
  expect(contentLangOfPath("/worksheets/ru-place-value-wr1")).toBe("ru");
  expect(contentLangOfPath("/learn/fair-share")).toBeNull();
  expect(contentLangOfPath("/worksheets/number-line-jumps")).toBeNull();
  expect(contentLangOfPath("/learn")).toBeNull();
  expect(contentLangOfPath("/news/ar-kg-tally-marks-five")).toBeNull();
});

it("keeps blank catalog searches out of the index on plain and localized URLs", () => {
  for (const path of ["/learn?q=", "/magazine?q=book&q=", "/ru/news?q=", "/worksheets?level="]) {
    expect(proxy(req(path)).headers.get("x-robots-tag"), path).toBe("noindex, follow");
  }
  for (const path of ["/learn?utm_source=", "/learn/median?q=", "/news/editorial?q="]) {
    expect(proxy(req(path)).headers.has("x-robots-tag"), path).toBe(false);
  }
});
