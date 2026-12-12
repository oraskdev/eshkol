import { calendarOutlook, type calendars } from "../learning/calendar-collections";

export function calendarReview(collection: typeof calendars, today: string) {
  let active = 0;
  let upcoming = 0;
  const past = [];
  for (const calendar of collection) {
    const outlook = calendarOutlook(calendar.dates, today);
    if (outlook.active.length) active++;
    else if (outlook.next.length) upcoming++;
    else {
      const end = calendar.dates.reduce((latest, [, , date]) => date > latest ? date : latest, "");
      past.push({calendar, end});
    }
  }
  past.sort((a,b) => b.end.localeCompare(a.end) || a.calendar.slug.localeCompare(b.calendar.slug));
  return {active, upcoming, past};
}
