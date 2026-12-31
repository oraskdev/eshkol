import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll } from "vitest";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import { weeklyActivityDays, newsEditionReport } from "../src/lib/growth/news-edition-report";
import { prisma, resetDb } from "./helpers";

afterAll(() => prisma.$disconnect());

it("separates fully and partly served days from days awaiting their first activity", () => {
  const days = [
    { date:"2026-12-30", linked:0, complete:4 },
    { date:"2026-12-29", linked:1, complete:3 },
    { date:"2026-12-28", linked:0, complete:0 },
    { date:"2026-12-27", linked:0, complete:2 },
    { date:"2026-12-26", linked:2, complete:2 },
  ];
  expect(weeklyActivityDays(days)).toEqual({
    ready:4, full:1, partial:1, excluded:1, uncovered:["2026-12-27","2026-12-30"],
  });
  expect(days[0].date).toBe("2026-12-30");
});

it("distinguishes an available empty week from missing data", async () => {
  await resetDb();
  const { previous } = await newsEditionReport(new Date("2026-12-31T12:00:00Z"));
  const empty = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(empty).toContain("הוצאו מהחישוב 7");
  expect(empty).not.toContain("#activity-gap-");
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:null}))).not.toContain("week-activity-days");
});
