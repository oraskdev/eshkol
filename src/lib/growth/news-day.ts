import { israelDate } from "../dates";

export const dailyNewsTarget = 10;

// Israel's offset changes after midnight. Resolve each boundary separately,
// including on 23- and 25-hour days. israelDate is a date label in UTC.
const hour = 3600000;
function midnight(label: number) {
  const summer = new Date(label - 3 * hour);
  return +israelDate(summer) === label ? summer : new Date(label - 2 * hour);
}
export function newsDay(now: Date) {
  const label = +israelDate(now);
  return {
    channel: "news",
    status: "PUBLISHED",
    publishedAt: { gte: midnight(label), lt: midnight(label + 24 * hour) },
  };
}

// Seven completed civil days plus today so far. Only timestamps leave the DB.
export function publicationWindow(now: Date) {
  const firstDay = +israelDate(now) - 7 * 24 * hour;
  return {
    channel: "news",
    status: "PUBLISHED",
    publishedAt: { gte: midnight(firstDay), lte: now },
  };
}

export function publicationPace(now: Date, rows: { publishedAt: Date | null }[]) {
  const { gte } = publicationWindow(now).publishedAt;
  const label = +israelDate(now);
  const days = Array.from({ length: 8 }, (_, i) => ({
    date: new Date(label - i * 24 * hour).toISOString().slice(0, 10),
    count: 0,
  }));
  for (const { publishedAt } of rows) {
    if (!publishedAt || publishedAt < gte || publishedAt > now) continue;
    const index = (label - +israelDate(publishedAt)) / (24 * hour);
    days[index].count++;
  }
  const [today, ...completed] = days;
  return {
    today, completed,
    met: completed.filter(day => day.count >= dailyNewsTarget).length,
    shortfall: completed.reduce((sum, d) => sum + Math.max(0, dailyNewsTarget - d.count), 0),
  };
}
