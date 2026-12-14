const DAY = 86_400_000;
const iso = (date: Date) => date.toISOString().slice(0, 10);
function parseDay(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(+date) && iso(date) === value ? date : null;
}
export type GrowthSelection = { d?: string; from?: string; to?: string };
export function growthPeriod(input: GrowthSelection, now = new Date()) {
  const midnight = new Date(iso(now) + "T00:00:00Z");
  const from = parseDay(input.from), to = parseDay(input.to);
  let label = input.d ?? "7";
  let end = new Date(+midnight + DAY);
  let days = Number(label);
  let invalid = false;
  if (input.from || input.to) {
    if (from && to && +from <= +to && +to <= +midnight && +to - +from < 366 * DAY) {
      label = "custom"; end = new Date(+to + DAY); days = (+end - +from) / DAY;
    } else {invalid = true; days = 7; label = "7";}
  } else if (label === "yesterday") {days = 1; end = midnight;}
  else if (![1,7,28,30,90,365].includes(days)) {days = 7; label = "7";}
  const since = new Date(+end - days * DAY);
  const until = new Date(Math.min(+now,+end));
  const prior = new Date(+since - days * DAY);
  return {days,label,invalid,since,until,prior,priorUntil:new Date(+prior+(+until- +since)),
    first:iso(since),last:iso(new Date(+end-1)),query:label==="custom"?new URLSearchParams({from:iso(since),to:iso(new Date(+end-1))}).toString():"d="+label};
}
