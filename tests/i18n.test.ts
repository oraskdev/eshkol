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
