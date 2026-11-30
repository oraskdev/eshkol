import { israelDate, toDateInput } from "@/lib/dates";
import { schoolVacations } from "@/lib/school-vacations";

const day = new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function CalendarDate({ value }: { value: string }) {
  return <time dateTime={value}>{day.format(new Date(value))}</time>;
}

function VacationDates({ vacation }: { vacation: (typeof schoolVacations)[number] }) {
  return (
    <>
      <p><CalendarDate value={vacation.start} />{vacation.end !== vacation.start && <> עד <CalendarDate value={vacation.end} /></>}</p>
      <p className="mt-1 text-sm text-ink/70">חוזרים ללימודים <CalendarDate value={vacation.back} /></p>
    </>
  );
}

/** `showSource` = link to the Ministry of Education calendar (hidden in the children's world: no external links there). */
export function VacationCalendar({ showSource = true }: { showSource?: boolean }) {
  const today = toDateInput(israelDate());
  const [next, ...upcoming] = schoolVacations.filter((vacation) => vacation.end >= today);
  const past = schoolVacations.filter((vacation) => vacation.end < today);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold text-grape-800">לוח חופשות</h1>
        <p className="text-ink/70">תשפ״ז · <bdi>2026–2027</bdi> · בתי הספר היסודיים בחינוך הרשמי היהודי</p>
      </header>
      {next && (
        <section className="card3d border-grape-300 bg-grape-50 p-5">
          <p className="font-bold text-grape-700">{next.start <= today ? "אנחנו בחופשה!" : "החופשה הבאה"}</p>
          <h2 className="my-1 text-3xl font-bold text-grape-800">{next.name}</h2>
          <VacationDates vacation={next} />
        </section>
      )}
      {upcoming.length > 0 && (
        <section>
          <h2 className="mb-2 text-xl font-bold text-grape-800">בהמשך השנה</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {upcoming.map((vacation) => (
              <li key={vacation.start} className="card3d p-4">
                <h3 className="mb-1 text-lg font-bold text-grape-800">{vacation.name}</h3>
                <VacationDates vacation={vacation} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {past.length > 0 && (
        <details className="card3d p-4" open={!next}>
          <summary className="cursor-pointer font-bold text-grape-800">חופשות שהסתיימו ({past.length})</summary>
          <ul className="mt-2 divide-y divide-grape-100">
            {past.map((vacation) => (
              <li key={vacation.start} className="py-2">
                <h3 className="font-bold">{vacation.name}</h3>
                <VacationDates vacation={vacation} />
              </li>
            ))}
          </ul>
        </details>
      )}
      {showSource && (
        <a className="self-start text-sm font-semibold text-grape-700 underline" href="https://apps.education.gov.il/mankal/Hodaa.aspx?siduri=362" target="_blank" rel="noopener noreferrer">
          ללוח החופשות של משרד החינוך ↗
        </a>
      )}
    </div>
  );
}
