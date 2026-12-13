import { expect, it } from "vitest";
import { publicationPace, publicationWindow } from "../src/lib/growth/news-day";

const now = new Date("2026-12-13T13:00Z");
const copies = (n: number, at: string) => Array.from({ length: n }, () => ({ publishedAt: new Date(at) }));

it("measures a week of published news with inclusive local midnight and excludes future and old rows", () => {
  expect(publicationWindow(now)).toEqual({
    channel: "news", status: "PUBLISHED", publishedAt: { gte: new Date("2026-12-05T22:00Z"), lte: now },
  });
  const pace = publicationPace(now, [
    ...copies(2,"2026-12-05T21:59:59Z"), ...copies(9,"2026-12-05T22:00Z"),
    ...copies(10,"2026-12-10T22:00Z"), ...copies(15,"2026-12-12T21:59:59Z"),
    ...copies(1,"2026-12-12T22:00Z"), { publishedAt: now }, { publishedAt: null },
    ...copies(4,"2026-12-13T13:01Z"),
  ]);
  expect(pace.today).toEqual({date:"2026-12-13",count:2});
  expect(pace.completed.map(d=>d.count)).toEqual([15,10,0,0,0,0,9]);
  expect(pace.met).toBe(2);
  expect(pace.shortfall).toBe(41);
});

it.each([
  ["2026-03-30T06:00Z","2026-03-22T22:00Z","2026-03-27T21:00Z","2026-03-28"],
  ["2026-10-28T06:00Z","2026-10-20T21:00Z","2026-10-25T22:00Z","2026-10-26"],
  ["2027-01-02T06:00Z","2026-12-25T22:00Z","2026-12-31T22:00Z","2027-01-01"],
])("groups both sides of Israel midnight across clock or year changes on %s", (instant,start,boundary,date) => {
  const current = new Date(instant);
  expect(publicationWindow(current).publishedAt.gte).toEqual(new Date(start));
  const { completed } = publicationPace(current,[...copies(2,boundary),{publishedAt:new Date(Date.parse(boundary)-1)}]);
  const index = completed.findIndex(day => day.date === date);
  expect(completed[index].count).toBe(2);
  expect(completed[index+1].count).toBe(1);
});
