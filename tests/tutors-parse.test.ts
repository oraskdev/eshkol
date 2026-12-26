import { expect, it } from "vitest";
import { checkAd } from "../src/lib/tutors/ad";
import { CITIES, CITY_ALIASES } from "../src/lib/tutors/cities";
import { canonicalCity, findCity, findGrades, findPrice, gradesFromList, hasContact, langsFromList, parseAd, priceFromCell, scriptOf } from "../src/lib/tutors/parse";
import type { TutorAdData } from "../src/lib/tutors/options";

const good: TutorAdData = {
  name: "מיכל", subjects: ["reading", "first-grade"], grades: ["1", "k"], city: "חיפה", places: ["online", "home"], langs: ["he"], priceMin: 120, priceMax: 150,
  description: "מלמדת קריאה וחשבון דרך משחק, עם ניסיון של שמונה שנים בגני ילדים ובכיתות א׳.",
};

it("fills the form from a Hebrew ad and removes the contact details", () => {
  const ad = parseAd("מורה פרטית מנוסה בראשון לציון! הכנה לכיתה א', קריאה וחשבון לכיתות א'-ג'. מגיעה עד הבית או בזום. דוברת עברית וצרפתית. 120 ש\"ח לשעה. טלפון: 050-123 4567 mail@example.com www.example.co.il/x");
  expect(ad).toMatchObject({ subjects: ["first-grade", "reading", "math"], grades: ["k", "1", "2", "3"], city: "ראשון לציון", places: ["visit", "online"], langs: ["he", "fr"], priceMin: 120, priceMax: 120 });
  expect(hasContact(ad.description)).toBe(false);
  expect(ad.description).not.toMatch(/example|טלפון|4567/);
});

it("reads Russian, Arabic, English and French ads", () => {
  expect(parseAd("Репетитор по математике в Хайфе и онлайн, 1-4 классы, подготовка к школе. Цена 100-130 шекелей.")).toMatchObject({ subjects: ["first-grade", "math"], grades: ["1", "2", "3", "4"], city: "חיפה", places: ["online"], langs: ["ru"], priceMin: 100, priceMax: 130 });
  expect(parseAd("معلمة رياضيات في الناصرة للصفوف 3-6 عبر زوم، السعر 90 شيكل")).toMatchObject({ subjects: ["math"], city: "נצרת", places: ["online"], langs: ["ar"], priceMin: 90 });
  expect(parseAd("English tutor in Tel Aviv, grades 7-9, at your home, 150 NIS")).toMatchObject({ subjects: ["english"], grades: ["7", "8", "9"], city: "תל אביב-יפו", places: ["visit"], langs: ["en"] });
  expect(parseAd("Professeure à Netanya, cours de français et mathématiques en ligne")).toMatchObject({ subjects: ["math", "french"], city: "נתניה", places: ["online"], langs: ["fr"] });
});

it("finds the longer city name first and knows short forms", () => {
  expect(findCity("גרה במודיעין עילית")).toBe("מודיעין עילית");
  expect(findCity("שיעורים במודיעין")).toBe("מודיעין-מכבים-רעות");
  expect(findCity("קרית אתא")).toBe("קריית אתא");
  expect(findCity("אזור ת\"א")).toBe("תל אביב-יפו");
  expect(findCity("ילוד חמוד")).toBe("");
  for (const [he, ...rest] of CITIES) for (const name of [he, ...rest]) expect(canonicalCity(name)).toBe(he);
  for (const target of Object.values(CITY_ALIASES)) expect(CITIES.some((c) => c[0] === target), target).toBe(true);
  expect(canonicalCity("כפר תבור")).toBe("כפר תבור");
});

it("reads grades from sentences and from list cells", () => {
  expect(findGrades("הכנה לכיתה א׳")).toEqual(["k"]);
  expect(findGrades("כיתות י' עד י\"ב")).toEqual(["10", "11", "12"]);
  expect(findGrades("תלמידי יסודי")).toEqual(["1", "2", "3", "4", "5", "6"]);
  expect(gradesFromList("גן חובה; א; ב")).toEqual(["k", "1", "2"]);
  expect(gradesFromList("א'-ג', י\"א")).toEqual(["1", "2", "3", "11"]);
  expect(gradesFromList("4-6")).toEqual(["4", "5", "6"]);
  expect(gradesFromList("משהו")).toEqual([]);
  expect(langsFromList("עברית; צרפתית")).toEqual(["he", "fr"]);
});

it("catches contact details in any spelling but not prices, years or grades", () => {
  for (const s of ["050-1234567", "050 123 45 67", "+972 50-123-4567", "٠٥٠١٢٣٤٥٦٧", "א@ב.com", "a @ b.co.il", "facebook.com/x", "wa.me/97250", "@my_insta", "*2345", "0 5 0 1 2 3 4 5 6 7"]) expect(hasContact(s), s).toBe(true);
  for (const s of ["100-150 ש\"ח", "80, 100, 120 או 150", "משנת 2015 ועד 2026", "כיתות 1-12.", "ניסיון של 10 שנים. אוהבת ילדים", "5 יחידות בגרות (581, 582)"]) expect(hasContact(s), s).toBe(false);
  expect(findPrice("ניסיון של 15 שנים")).toBeNull();
  expect(priceFromCell("100-150")).toEqual([100, 150]);
  expect(priceFromCell("לפי שיחה")).toBeNull();
  expect(priceFromCell("5000")).toBeUndefined();
});

it("validates an ad and names the field to fix", () => {
  expect(checkAd(good).ad).toEqual({ ...good, subjects: ["first-grade", "reading"], grades: ["k", "1"], places: ["home", "online"] });
  expect(checkAd({ ...good, city: "Haifa" }).ad?.city).toBe("חיפה");
  expect(checkAd({ ...good, city: "", places: ["online"] }).ad?.city).toBe("");
  expect(checkAd({ ...good, city: "" }).error).toBe("city");
  expect(checkAd({ ...good, priceMin: null, priceMax: 90 }).ad).toMatchObject({ priceMin: null, priceMax: null });
  expect(checkAd({ ...good, priceMax: 100 }).error).toBe("priceMin");
  expect(checkAd({ ...good, name: "12" }).error).toBe("name");
  expect(checkAd({ ...good, subjects: ["cooking"] }).error).toBe("subjects");
  expect(checkAd({ ...good, grades: [] }).error).toBe("grades");
  expect(checkAd({ ...good, description: "קצר" }).error).toBe("description");
  expect(checkAd({ ...good, description: good.description + " 0501234567" }).error).toBe("contact");
  expect(checkAd({ ...good, name: "מיכל 050-1234567" }).error).toBe("contact");
  expect(checkAd(null).error).toBe("description");
  expect(scriptOf("Привет, я преподаю математику")).toBe("ru");
});
