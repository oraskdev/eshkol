import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";
import { localePath, splitLocale } from "../src/lib/i18n/config";
import { ALL_AR, ALL_EN, CHROME_AR, CHROME_EN } from "../src/lib/i18n/dict";
import { gradeLabel } from "../src/lib/i18n/grades";

const req = (path: string, cookie?: string) =>
  new NextRequest("https://kitaalef.com" + path, { headers: cookie ? { cookie } : {} });

it("splits and builds language paths", () => {
  expect(splitLocale("/ar/learn/x")).toEqual(["ar", "/learn/x"]);
  expect(splitLocale("/en")).toEqual(["en", "/"]);
  expect(splitLocale("/arabic")).toEqual([null, "/arabic"]);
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
});

it("names age bands in each language", async () => {
  const { bandLabel } = await import("../src/lib/i18n/grades");
  expect(bandLabel("א׳–ג׳", "ar")).toBe("الصفوف 1–3");
  expect(bandLabel("י׳–י״ב", "en")).toBe("Grades 10–12");
  expect(bandLabel("ז׳–ט׳", "en")).toBe("Grades 7–9");
  expect(bandLabel("גן 5–6", "ar")).toBe("الروضة (5–6)");
  expect(bandLabel("א׳–ג׳", "he")).toBe("א׳–ג׳");
});
