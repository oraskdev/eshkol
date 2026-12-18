import { describe, expect, it } from "vitest";
import { breadcrumbLd, searchDescription, searchTitle } from "../src/lib/public-site";
import { centerSearch, hubSearchCopy } from "../src/lib/learning/catalog";
import firstPublished from "../content/seo/first-published.json";

describe("search snippets", () => {
  it("drops the brand suffix only when it would push the topic past what Google shows", () => {
    expect(searchTitle("קצר | KitaAlef")).toBe("קצר | KitaAlef");
    const long = "מוסמך בפיזיקה במכון ויצמן · המעבר מבחינות לפרויקט ניסויי בשנה א׳ | KitaAlef";
    expect(searchTitle(long)).toBe("מוסמך בפיזיקה במכון ויצמן · המעבר מבחינות לפרויקט ניסויי בשנה א׳");
  });

  it("cuts long descriptions at a sentence or a word, never mid-word", () => {
    const short = "תיאור קצר.";
    expect(searchDescription(short)).toBe(short);
    const sentences = "משפט ראשון וארוך שמסביר את העמוד בצורה ברורה, מפורטת ומדויקת לקוראים, להורים, למורים ולמנועי החיפוש. " + "עוד משפט ארוך ".repeat(12);
    const cut = searchDescription(sentences);
    expect(cut.length).toBeLessThanOrEqual(158);
    expect(cut.endsWith(".")).toBe(true);
    const words = "מילה ".repeat(60);
    const w = searchDescription(words);
    expect(w.length).toBeLessThanOrEqual(158);
    expect(w.endsWith("מילה…")).toBe(true);
  });

  it("gives every hub a search title and description that fit the snippet", () => {
    for (const [center, [title, description]] of Object.entries(centerSearch)) {
      expect((title + " | KitaAlef").length, center).toBeLessThanOrEqual(65);
      expect(description.length, center).toBeGreaterThanOrEqual(90);
      expect(description.length, center).toBeLessThanOrEqual(158);
    }
    const he = hubSearchCopy("games");
    expect(he[0]).toContain("משחקי למידה לילדים");
    const ar = Object.assign((s: string) => "AR:" + s, { locale: "ar" });
    expect(hubSearchCopy("games", ar)[0]).toBe("AR:משחקי למידה | KitaAlef");
  });

  it("builds breadcrumb structured data with absolute URLs", () => {
    const ld = breadcrumbLd([["בית", "/"], ["כלים", "/tools"]]);
    expect(ld.itemListElement.map((i) => i.item)).toEqual(["https://kitaalef.com/", "https://kitaalef.com/tools"]);
    expect(ld.itemListElement[1].position).toBe(2);
  });

  it("stores first-publication dates only as real calendar dates for public paths", () => {
    const entries = Object.entries(firstPublished as Record<string, string>);
    expect(entries.length).toBeGreaterThan(7000);
    for (const [path, date] of entries) {
      expect(path).toMatch(/^\/[a-z]+\/[a-z0-9-]+$/);
      expect(date).toMatch(/^2026-(0[1-9]|1[0-2])-\d{2}$/);
      expect(date <= "2026-12-18").toBe(true);
    }
  });
});

import { bandPhrase, worksheetDescription } from "../src/lib/seo-copy";
describe("worksheet descriptions", () => {
  it("adds age and answers to short intros and leaves long ones alone", () => {
    expect(bandPhrase("ד׳–ו׳")).toBe("לכיתות ד׳–ו׳");
    expect(bandPhrase("א׳")).toBe("לכיתה א׳");
    expect(bandPhrase("גן 5–6")).toBe("לגן 5–6");
    expect(bandPhrase(undefined)).toBe("");
    expect(worksheetDescription("מתרגלים איזה מחוג מראה שעה.", "א׳–ג׳")).toBe("מתרגלים איזה מחוג מראה שעה. דף עבודה להדפסה לכיתות א׳–ג׳, עם תשובות.");
    expect(worksheetDescription("בלי נקודה", undefined)).toBe("בלי נקודה. דף עבודה להדפסה, עם תשובות.");
    const long = "א".repeat(120);
    expect(worksheetDescription(long, "ב׳")).toBe(long);
  });
});
