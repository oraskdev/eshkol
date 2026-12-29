import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import { NewsEvidence } from "@/components/editorial/NewsEvidence";
import { activities } from "@/lib/editorial/news-activities";
import { LOCALES, localePath } from "@/lib/i18n/config";

it.each(LOCALES)("checks the headline arithmetic and omits unavailable story links in %s", locale => {
  const render = (available: typeof activities) =>
    renderToStaticMarkup(createElement(NewsEvidence, { locale, available }));
  const lesson = render([]);
  expect(lesson).not.toContain("href=");
  expect(lesson.match(/<summary>/g)).toHaveLength(2);
  const [fare, campuses] = lesson.split("<summary>").slice(1).map(s => s.split("</details>")[0]);
  const original = 72 * 100 / 120;
  expect(fare.match(/\d+/g)).toEqual(["1", "72", "120", "20", String(72-original), String(original), "72"]);
  expect(lesson).toContain((72*.2).toFixed(2).replace(".", locale === "ru" ? "," : "."));
  // All ways to close two of the three campuses eliminate exactly one college.
  const closures = [[0,1], [0,2], [1,2]].map(sites =>
    Number(sites.includes(0) && sites.includes(1)) + Number(sites.includes(2)));
  expect(closures).toEqual([1,1,1]);
  expect(campuses).toContain({he:"מכללה אחת", en:"one college", ar:"كلية واحدة", ru:"один колледж"}[locale]);
  for (const anchor of ["original-price", "campus-lab"]) {
    const selected = activities.filter(item => item.anchor === anchor);
    expect(selected).toHaveLength(1);
    const html = render(selected);
    expect(html.match(/href=/g)).toHaveLength(1);
    expect(html).toContain(localePath(locale, "/news/" + selected[0].slug) + "#" + anchor);
  }
});
