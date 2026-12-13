import { describe, expect, it } from "vitest";
import { allResources } from "@/lib/learning/catalog";
import { translatorFor } from "@/lib/i18n/server";
import { lessonBreadcrumbs, lessonDescription, lessonTitle } from "@/lib/learning/lesson-seo";

describe("lesson search snippets", () => {
  it("offers the explanation and example when the title has room", () => {
    expect(lessonTitle({ title: "أنواع الخبر", intro: "" }, "العربية", "ar")).toBe(
      "أنواع الخبر · شرح مبسّط مع مثال | KitaAlef",
    );
    expect(lessonTitle({ title: "שברים פשוטים", intro: "" }, "חשבון", "he")).toBe(
      "שברים פשוטים · הסבר פשוט עם דוגמה | KitaAlef",
    );
  });
  it("falls back to the subject, then to the bare title, instead of running long", () => {
    const mid = "א".repeat(40);
    expect(lessonTitle({ title: mid, intro: "" }, "חשבון", "he")).toBe(mid + " · חשבון | KitaAlef");
    const long = "א".repeat(60);
    expect(lessonTitle({ title: long, intro: "" }, "חשבון", "he")).toBe(long + " | KitaAlef");
  });
  it("keeps a short intro whole and adds the example note", () => {
    expect(lessonDescription({ title: "", intro: "שבר הוא חלק משלם." }, "he")).toBe(
      "שבר הוא חלק משלם. עם דוגמה ברורה.",
    );
    expect(lessonDescription({ title: "", intro: "Дробь — это часть целого" }, "ru")).toBe(
      "Дробь — это часть целого. С понятным примером.",
    );
  });
  it("cuts a long intro at a sentence end", () => {
    const first = "הנשיא נבחר בידי חברי הכנסת בהצבעה חשאית, ולא בידי הציבור בבחירות כלליות.";
    const d = lessonDescription({ title: "", intro: first + " " + "מילה ".repeat(40) }, "he");
    expect(d).toBe(first + " עם דוגמה ברורה.");
  });
  it("cuts a long single sentence at a word and marks the cut", () => {
    const d = lessonDescription({ title: "", intro: "كلمة ".repeat(60).trim() }, "ar");
    expect(d.endsWith("كلمة… مع مثال واضح.")).toBe(true);
    expect(d.length).toBeLessThanOrEqual(155);
  });
  it("every lesson gets a full title within 65 characters or its bare title, and a description within 155", () => {
    for (const r of allResources()) {
      const lang = r.lang ?? "he";
      const title = lessonTitle(r, r.lang ? translatorFor(r.lang)(r.subject) : r.subject, lang);
      expect(title.startsWith(r.title)).toBe(true);
      expect(title.endsWith(" | KitaAlef")).toBe(true);
      if (title !== r.title + " | KitaAlef") expect(title.length).toBeLessThanOrEqual(65);
      const description = lessonDescription(r, lang);
      expect(description.length).toBeLessThanOrEqual(155);
      expect(description.length).toBeGreaterThan(40);
    }
  });
  it("lists home, the library and the lesson as breadcrumbs", () => {
    const b = lessonBreadcrumbs("https://kitaalef.com", "x", "שיעור", "בית", "ספריית הלמידה");
    expect(b.itemListElement.map((i) => [i.position, i.name, i.item])).toEqual([
      [1, "בית", "https://kitaalef.com/"],
      [2, "ספריית הלמידה", "https://kitaalef.com/learn"],
      [3, "שיעור", "https://kitaalef.com/learn/x"],
    ]);
  });
});

it("keeps reviewed descriptions intact in both lesson languages without adding a second promise", () => {
  const curated = allResources().filter(r => r.searchDescription);
  expect(curated.map(r => r.slug)).toEqual(expect.arrayContaining([
    "ar-litmus-paper-acid-base", "israel-president-election-term", "phishing-message-red-flags",
  ]));
  for (const r of curated) {
    const lang = r.lang ?? "he";
    const title = lessonTitle(r, r.subject, lang);
    expect(title).toBe(r.title + " | KitaAlef");
    expect(title.length).toBeLessThanOrEqual(65);
    expect(lessonDescription(r, lang)).toBe(r.searchDescription);
    expect(r.searchDescription).not.toContain("…");
  }
});
