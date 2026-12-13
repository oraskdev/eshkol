import { expect, it, vi } from "vitest";
import { recentPhrases, trendReader, trendScore } from "../scripts/editorial/news-trends";
import { dailyNewsTarget, newsDay } from "../src/lib/growth/news-day";
import { publishInstitutionReport } from "../scripts/editorial/institution-news";

const now = new Date("2026-12-13T11:00Z");
const item = (t: string, at = now) => `<item><title>${t}</title><pubDate>${at.toUTCString()}</pubDate></item>`;
const xml = "<rss><channel>" + item("ליקוי ירח") + item("ליקוי-ירח") + item("חינוך") +
  item("מוזיאון") + item("כוכבים",new Date(+now-86400000)) + item("ליקוי חמה",new Date(+now+10000)) + "</channel></rss>";

it("uses dated exact phrases or words and suppresses generic and stale input", () => {
  const terms = recentPhrases(xml, now);
  expect(terms).toEqual(["ליקוי ירח","מוזיאון"]);
  expect(trendScore("פעילות על ליקוי ירח", terms)).toBe(2);
  expect(trendScore("מוזיאון המדע", terms)).toBe(1);
  expect(trendScore("המוזיאון", terms)).toBe(0);
  expect(trendScore("פעילות על ליקוי חמה", terms)).toBe(0);
});
it("caches a bounded feed, tolerates outages and never follows a result link", async () => {
  const request = vi.fn().mockResolvedValueOnce(new Response(xml))
    .mockResolvedValueOnce(new Response("unavailable",{status:503}))
    .mockResolvedValueOnce(new Response("x".repeat(512001)));
  const read=trendReader(request);
  expect(await read(now)).toHaveLength(2);
  expect(await read(new Date(+now+300000))).toHaveLength(2);
  expect(await read(new Date(+now+1800000))).toEqual([]);
  expect(await read(new Date(+now+3600000))).toEqual([]);
  expect(request).toHaveBeenCalledTimes(3);
  expect(request.mock.calls.every(([url])=>url==="https://trends.google.com/trending/rss?geo=IL")).toBe(true);
});
it.each([["2026-03-27",23],["2026-10-25",25],["2026-12-13",24]])("uses the entire Jerusalem calendar day on %s", (date,hours) => {
  const {gte,lt}=newsDay(new Date(date+"T09:00Z")).publishedAt;
  expect(+lt-+gte).toBe(hours*3600000);
  expect(newsDay(new Date(+lt-1)).publishedAt.gte).toEqual(gte);
  expect(newsDay(lt).publishedAt.gte).toEqual(lt);
});
it("stops before fetching or drafting once ten stories are published",async()=>{
  const count=vi.fn().mockResolvedValue(10);
  const client={publication:{count, findFirst:async()=>({publishedAt:now})}};
  expect(dailyNewsTarget).toBe(10);
  await publishInstitutionReport(client as unknown as Parameters<typeof publishInstitutionReport>[0],now);
  expect(count).toHaveBeenCalledWith({where:{channel:"news",status:"PUBLISHED",publishedAt:{gte:new Date("2026-12-12T22:00Z"),lt:new Date("2026-12-13T22:00Z")}}});
});
