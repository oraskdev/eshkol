import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { readEditions } from "../scripts/editorial/editions";
import { contentAttrs, dirOfLang, textLang, titleAttrs } from "../src/lib/i18n/config";
import { installPublicCatalogue } from "../src/lib/learning/editorial-supplement";
import type { Worksheet } from "../src/lib/learning/editorial-supplement";
import { resources } from "../src/lib/learning/catalog";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { normalizeSearch } from "../src/lib/learning/search";
import { printText } from "../src/lib/learning/print-text";
import { textAlign } from "../src/lib/learning/pdf";
import { russianMaterials } from "../src/lib/learning/russian";

afterEach(() => installPublicCatalogue({ lessons: [], sheets: [], canonicals: [] }));

// 30-word bodies: each edition section needs at least 25 words and must be unique.
const body = (n: number) =>
  Array.from({ length: 30 }, (_, i) => "слово" + n + "x" + i).join(" ");
function edition(headings: string[]) {
  const dir = mkdtempSync(path.join(tmpdir(), "ru-edition-"));
  const header = {
    mode: "create",
    slug: "ru-test-edition",
    category: "teachers",
    resource: resources[0].slug,
    title: "Как объяснить дроби новым репатриантам",
    intro: "Короткое руководство для учителей, у которых в классе есть русскоязычные ученики.",
    lang: "ru",
  };
  const lines = headings.flatMap((h, i) => [h, body(i)]);
  writeFileSync(path.join(dir, "ru-test-edition.txt"), JSON.stringify(header) + "\n" + lines.join("\n") + "\n");
  return dir;
}

it("accepts a Russian edition with Cyrillic headings", () => {
  const [e] = readEditions(edition(["Начнём с примера", "Типичная ошибка", "Проверка понимания", "Задание на дом"]));
  expect(e.slug).toBe("ru-test-edition");
  expect(e.data.sections.map((s) => s.heading)).toContain("Типичная ошибка");
  expect(textLang(e.data.title)).toBe("ru");
});

it("rejects a Russian edition whose headings are in Hebrew", () => {
  expect(() => readEditions(edition(["Начнём с примера", "טעות נפוצה", "Проверка понимания", "Задание на дом"]))).toThrow(
    "Invalid or repeated section",
  );
  expect(() => readEditions(edition(["Начнём с примера", "Типичная ошибка", "Check", "Задание на дом"]))).toThrow();
});

it("detects the content language from the script and never mistakes Hebrew for it", () => {
  expect(textLang("Дроби на числовой прямой")).toBe("ru");
  expect(textLang("الكسور على خط الأعداد")).toBe("ar");
  expect(textLang("שברים על ציר המספרים")).toBeUndefined();
  expect(textLang("Урок: שברים")).toBeUndefined();
  expect(textLang("Fractions")).toBeUndefined();
});

it("renders Russian lessons, sheets and guide cards left to right and Arabic ones right to left", () => {
  expect(dirOfLang("ru")).toBe("ltr");
  expect(dirOfLang("ar")).toBe("rtl");
  expect(contentAttrs("ru")).toEqual({ lang: "ru", dir: "ltr" });
  expect(contentAttrs("ar")).toEqual({ lang: "ar", dir: "rtl" });
  expect(contentAttrs(undefined)).toEqual({ lang: "he", dir: undefined });
  expect(titleAttrs("Как устроена школа в Израиле")).toEqual({ lang: "ru", dir: "ltr" });
  expect(titleAttrs("איך בנוי בית הספר")).toEqual({});
  // The lesson and worksheet pages put these attributes on their <article>.
  for (const page of ["src/app/learn/[slug]/page.tsx", "src/app/worksheets/[slug]/page.tsx"])
    expect(readFileSync(page, "utf8")).toMatch(/<article className="library resource-page" \{\.\.\.contentAttrs\(\w\.lang\)\}>/);
  expect(readFileSync("src/components/editorial/Story.tsx", "utf8")).toContain("dir={channel===\"news\" ? dirOf(t.locale) : lang ? dirOfLang(lang) : undefined}");
});

it("keeps Russian worksheets off the Hebrew grade pages and lists them on the Russian hub", () => {
  // A real Hebrew sheet that appears on a grade-subject page, copied as a Russian sheet.
  const pick = worksheetEntries().map((w) => ({ w, subject: w.subjects[0] })).find(
    ({ w, subject }) => subject && gradeSubjectSheets(w.band, subject).some((s) => s.slug === w.slug),
  )!;
  const base = worksheets.find((w) => w.slug === pick.w.slug)!;
  const russian: Worksheet = { ...base, slug: "ru-" + base.slug, title: "Рабочий лист: " + base.slug, lang: "ru" };
  const unmarked: Worksheet = { ...base, slug: "ru2-" + base.slug, title: "Лист без отметки языка: " + base.slug };
  installPublicCatalogue({ lessons: [], sheets: [russian, unmarked], canonicals: [] });
  const entries = worksheetEntries();
  expect(entries.find((w) => w.slug === russian.slug)?.lang).toBe("ru");
  // Older sheets without `lang` are recognised by their Cyrillic title.
  expect(entries.find((w) => w.slug === unmarked.slug)?.lang).toBe("ru");
  const onGradePage = gradeSubjectSheets(pick.w.band, pick.subject).map((w) => w.slug);
  expect(onGradePage).toContain(base.slug);
  expect(onGradePage).not.toContain(russian.slug);
  expect(onGradePage).not.toContain(unmarked.slug);
  // The grade landing page keeps only Hebrew sheets (`!w.lang`).
  const gradeSheets = entries.filter((w) => !w.lang && matchWorksheet(w, { band: pick.w.band })).map((w) => w.slug);
  expect(gradeSheets).not.toContain(russian.slug);
  // The hub lists Russian sheets only (the repository now ships its own Russian sheets too).
  const hub = russianMaterials().sheets;
  expect(hub.map((w) => w.slug)).toContain(russian.slug);
  expect(hub.map((w) => w.slug)).not.toContain(base.slug);
  expect(hub.every((w) => w.slug.startsWith("ru"))).toBe(true);
  expect(readFileSync("src/app/worksheets/grades/[grade]/page.tsx", "utf8")).toContain("(w) => !w.lang && matchWorksheet");
});

it("prints Russian lines from the left margin and Hebrew and Arabic lines from the right", () => {
  expect(textAlign("ru")).toBe("left");
  expect(textAlign("ar")).toBe("right");
  expect(textAlign(undefined)).toBe("right");
  const calls: { value: string; x: number; options?: { align?: string } }[] = [];
  const pdf = {
    y: 0,
    x: 0,
    text(value: string, x: number, _y: number, options?: { align?: string }) {
      calls.push({ value, x, options });
      return pdf;
    },
    widthOfString: (s: string) => s.length * 5,
    currentLineHeight: () => 10,
    markContent: () => pdf,
    endMarkedContent: () => pdf,
  } as unknown as PDFKit.PDFDocument;
  printText(pdf, "Объясните свой выбор", 48, 100, { width: 400, align: textAlign("ru") });
  expect(calls[0]).toMatchObject({ value: "Объясните свой выбор", x: 48, options: { align: "left" } });
  // A bidi-shaped line with align "left" starts at the left margin instead of the right one.
  calls.length = 0;
  printText(pdf, "שלום", 48, 100, { width: 400, align: "left" });
  expect(Math.min(...calls.map((c) => c.x))).toBe(48);
  calls.length = 0;
  printText(pdf, "שלום", 48, 100, { width: 400, align: "right" });
  expect(Math.max(...calls.map((c) => c.x + c.value.length * 5))).toBe(448);
});

it("folds ё into е when searching", () => {
  expect(normalizeSearch("Ёлка и ёжик")).toBe(normalizeSearch("елка и ежик"));
  expect(normalizeSearch("ЁЖ")).toBe("еж");
  expect(normalizeSearch("Ёлка").includes(normalizeSearch("елк"))).toBe(true);
});
