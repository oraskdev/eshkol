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
