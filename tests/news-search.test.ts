import { expect, it } from "vitest";
import originals from "../content/news/education-notices.json";
import { matchNews } from "../src/lib/editorial/news-search";

const row = originals.find(x => x.slug === "library-congress-currency-trust")!;
it("finds classroom activities in the selected language and shows the relevant passage", () => {
  for (const [language, query, excerpt] of [
    ["he", "הַפְסָקָה נוספת", "ציירו כרטיס"],
    ["ar", "استراحة   إضافية", "ارسموا بطاقة"],
    ["en", "EXTRA recess", "Draw a ticket"],
    ["ru", "дополнительную перемену", "Нарисуйте билет"],
  ] as const) {
    const result = matchNews(row, language, query);
    expect(result?.slug).toBe(row.slug);
    expect(result?.intro).toContain(excerpt);
  }
});
it("keeps language boundaries and withdraws outdated translations, even on a matching search", () => {
  expect(matchNews(row, "ru", "extra recess")).toBeNull();
  expect(matchNews({...row, title:"תיקון"}, "en", "ticket")).toBeNull();
  expect(matchNews(row, "ar", "ـ")).toBeNull();
  expect(matchNews(row, "he", "שטר")?.intro).toBe(row.intro);
});

it("finds graduation figures across local digit and grouping conventions", () => {
  const report = originals.find(x => x.slug === "boise-graduates-and-awards")!;
  for (const [language, query, displayed] of [
    ["ar", "٢٬٧٣٧", "2,737"], ["ar", "۳۴۲۸", "3,428"], ["he", "3428", "3,428"],
    ["ru", "2\u202f737", "2 737"], ["en", "2737", "2,737"],
  ] as const) {
    expect(matchNews(report, language, query)?.intro).toContain(displayed);
  }
  const grant = originals.find(x => x.slug === "pensacola-marine-engineering-labs")!;
  expect(matchNews(grant, "ru", "1,9 млн")).toBeTruthy();
  expect(matchNews(grant, "ru", "19 млн")).toBeNull();
  expect(matchNews({...report, intro:"תיקון"}, "ar", "٢٧٣٧")).toBeNull();
});

it("locates Wi-Fi activities with a keyboard space or a nonbreaking hyphen", () => {
  const report = originals.find(x => x.slug === "wifi-materials-classroom-test")!;
  for (const query of ["wifi", "Wi Fi", "Wi‑Fi"]) {
    expect(matchNews(report, "en", query)?.title).toContain("Wi-Fi");
    expect(matchNews(report, "ru", query)?.title).toContain("Wi-Fi");
  }
  expect(matchNews(report, "he", "wifi")).toBeNull();
});

it("finds the localized lab link only for a valid edition of the matching report", () => {
  for (const [slug, he, en, ar, ru] of [
    ["boise-music-tour-budget", "נקודת איזון", "break-even point", "نقطة التعادل", "точка безубыточности"],
    ["okuma-research-and-fiction", "עובדה ובדיון", "fact and fiction", "الحقيقة والخيال", "факт и вымысел"],
    ["york-documentation-study", "נקודות אחוז", "percentage points", "النقاط المئوية", "процентные пункты"],
    ["fromkin-archive-proposals", "ראיות היסטוריות", "historical evidence", "الأدلة التاريخية", "исторические свидетельства"],
    ["york-first-customer-pilot", "שימוש חוזר", "repeat bookings", "تكرار الحجز", "повторные бронирования"],
    ["groundwater-plan-representation", "הטיית מדגם", "sampling bias", "تحيز العينة", "смещение выборки"],
    ["ecu-plain-language-oversight", "קריאה ביקורתית", "critical reading", "القراءة النقدية", "критическое чтение"],
    ["wisconsin-supplier-pitch", "ממוצע ואחוזים", "averages and percentages", "المتوسط والنسب المئوية", "среднее и проценты"],
    ["canada-computing-collections", "אִחְסוּן תמונות", "IMAGE storage", "تخزين الصور", "хранение изображений"],
    ["missouri-game-reconstructions", "שתי קוביות", "probability with two dice", "بحجري نرد", "два кубика"],
    ["colombia-student-microgrid", "מחשבון אנרגיה", "energy calculator", "حاسبة الطاقة", "калькулятор энергии"],
  ]) {
    const report = originals.find(x => x.slug === slug)!;
    for (const [language, query] of [["he", he], ["en", en], ["ar", ar], ["ru", ru]] as const) {
      expect(matchNews(report, language, query)?.intro).toContain("·");
      expect(matchNews(row, language, query)).toBeNull();
      if (language !== "he") {
        expect(matchNews({ ...report, intro: "תיקון" }, language, query)).toBeNull();
        expect(matchNews(report, language, he)).toBeNull();
      }
    }
  }
});

it("links the time and grant lessons only while the source digest matches", async () => {
  const {default: sky} = await import("./fixtures/skywatch-december-2026.json");
  const grant = originals.find(x => x.slug === "carolina-award-average-bound")!;
  for (const [lang, time, bound] of [
    ["he", "חישוב משך זמן", "חסם תחתון"],
    ["ar", "الزمن المنقضي", "الحد الأدنى"],
    ["en", "elapsed time", "lower bound"],
    ["ru", "промежуток времени", "нижняя граница"],
  ] as const) {
    for (const [story, query] of [[sky,time],[grant,bound]] as const) {
      expect(matchNews(story,lang,query)?.intro).toContain("·");
      expect(matchNews({...story,sections:[]},lang,query)).toBeNull();
    }
  }
});

it("finds the audience activity only for the current article in each language", () => {
  const row = originals.find(x => x.slug === "marquette-views-users-sessions")!;
  for (const [locale, term] of [["he","מדידת קהל"],["en","audience measurement"],["ar","قياس الجمهور"],["ru","анализ аудитории"]] as const) {
    expect(matchNews(row,locale,term)?.intro).toContain("·");
    expect(matchNews({...row,sections:[]},locale,term)).toBeNull();
  }
});

it("only links the counting exercise from a verified Milwaukee edition", () => {
  const row = originals.find(x => x.slug === "milwaukee-credentials-count")!;
  for (const [locale, term] of [["he","ספירה ללא כפילויות"],["en","avoiding double counting"],["ar","العد دون تكرار"],["ru","подсчёт без повторов"]] as const) {
    expect(matchNews(row,locale,term)?.intro).toContain("·");
    expect(matchNews({...row,sections:[]},locale,term)).toBeNull();
  }
});

it("matches the library exercise in each language only while the source copy matches", () => {
  const row = originals.find(x => x.slug === "leeds-winter-study-access")!;
  for (const [locale, term] of [["he","חפיפה בין שעות"],["en","overlapping schedules"],["ar","تداخل المواعيد"],["ru","пересечение расписаний"]] as const) {
    expect(matchNews(row,locale,term)?.intro).toContain("·");
    expect(matchNews({...row,sections:[]},locale,term)).toBeNull();
  }
});

it("finds the map key in matching editions and hides the activity on correction", () => {
  const row = originals.find(x => x.slug === "georgia-grow-back-campus-design")!;
  for (const [locale, term] of [["he","מקרא מפה"],["en","map key"],["ar","مفتاح الخريطة"],["ru","условные знаки"]] as const) {
    expect(matchNews(row,locale,term)?.intro).toContain("·");
    expect(matchNews({...row,sections:[]},locale,term)).toBeNull();
  }
});

it("offers the hourly electricity comparison only on reviewed copies", () => {
  const row = originals.find(x => x.slug === "science-fair-alumni-grid-questions")!;
  for (const [locale, term] of [["he","צריכת חשמל לפי שעה"],["en","hourly electricity use"],["ar","استهلاك الكهرباء بالساعة"],["ru","расход электроэнергии по часам"]] as const) {
    expect(matchNews(row,locale,term)?.intro).toContain("·");
    expect(matchNews({...row,sections:[]},locale,term)).toBeNull();
  }
});
