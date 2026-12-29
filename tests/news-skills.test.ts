import sky from "./fixtures/skywatch-december-2026.json";
import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import originals from "../content/news/education-notices.json";
import { LOCALES, localePath } from "@/lib/i18n/config";
import { newsSkills } from "@/lib/editorial/news-skills";
import { activities } from "@/lib/editorial/news-activities";
import { matchNews } from "@/lib/editorial/news-search";
import { NewsSkills } from "@/components/editorial/NewsSkills";

it("covers each activity once without dead labels", () => {
  const keys = newsSkills.flatMap(skill => skill.anchors);
  expect(keys.sort()).toEqual(activities.map(a => a.anchor).sort());
  expect(new Set(keys).size).toBe(keys.length);
});

it.each(LOCALES)("filters %s skills by exact localized name and verified edition", locale => {
  const render = (available: typeof activities) =>
    renderToStaticMarkup(createElement(NewsSkills, { locale, available }));
  expect(render([])).toBe("");
  const guide = render(activities);
  expect(guide.match(/<li>/g)).toHaveLength(activities.length);
  for (const {anchors,copy} of newsSkills) {
    const [label, prompt, answer] = copy[locale];
    expect(guide).toContain(label);
    expect(guide).toContain(prompt);
    expect(guide).toContain(answer);
    for (const item of activities.filter(a => anchors.includes(a.anchor))) {
      const story = [sky,...originals].find(row => row.slug === item.slug)!;
      expect(matchNews(story, locale, label)?.slug).toBe(item.slug);
      expect(matchNews({...story,sections:[]}, locale, label)).toBeNull();
      const single = render([item]);
      expect(single.match(/<li>/g)).toHaveLength(1);
      expect(single).toContain(label + " <bdi>(1)</bdi>");
      expect(single).toContain(localePath(locale, "/news/"+item.slug)+"#"+item.anchor);
    }
  }
});

it.each(LOCALES)("checks the worked results in %s", locale => {
  const [budget,loans,time,sources,power] = newsSkills.map(s => s.copy[locale][2]);
  expect(budget).toContain(String(80 * 1.25 * 0.8));
  for (const n of [24/2,24]) expect(loans).toContain(String(n));
  expect(time).toContain(String(24*60+17-(23*60+48)-6));
  expect(sources).toContain({he:"אושרה",en:"approved",ar:"الموافقة",ru:"одобрен"}[locale]);
  expect(power).toContain(String(2 * 40));
  expect(power).toContain(String(40));
});
