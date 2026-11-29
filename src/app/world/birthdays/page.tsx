import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { upcomingBirthdays } from "@/lib/services/stats";
import { formatHeDate, israelDate } from "@/lib/dates";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfettiOnMount } from "@/components/ui/Confetti";

export const metadata = { title: "ימי הולדת" };

export default async function BirthdaysPage() {
  const { room } = await getWorldContext();
  const [list, events] = await Promise.all([
    upcomingBirthdays(room.id, 366),
    prisma.birthdayEvent.findMany({ where: { classRoomId: room.id, date: { gte: israelDate() } }, orderBy: { date: "asc" }, take: 6 }),
  ]);
  const today = list.filter((b) => b.inDays === 0);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🎂 ימי הולדת בכיתה</h1>
      {today.length > 0 && <ConfettiOnMount kind="birthday" />}
      {today.map((b) => (
        <section key={b.id} className="animate-pop rounded-[2rem] bg-gradient-to-l from-candy via-sun to-sky2 p-6 text-center text-white shadow-pop">
          <div className="text-7xl">🎉🎂🎈</div>
          <h2 className="text-4xl font-bold drop-shadow">מזל טוב, {b.firstName}!</h2>
          <p className="font-display text-xl drop-shadow">היום חוגגים לך יום הולדת — כל הכיתה שמחה איתך!</p>
        </section>
      ))}
      {events.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-grape-800">🎊 חגיגות מתוכננות</h2>
          {events.map((e) => (
            <article key={e.id} className="card3d p-4">
              <p className="chip bg-pink-100">{formatHeDate(e.date)}</p>
              <h3 className="mt-1 text-xl font-semibold">{e.title}</h3>
              {e.message && <p className="text-ink/75">{e.message}</p>}
            </article>
          ))}
        </section>
      )}
      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">📅 מי חוגג בקרוב?</h2>
        {list.length === 0 ? (
          <EmptyState emoji="🎈" title="עוד אין ימי הולדת ברשימה" text="כשההורים יוסיפו תאריכי יום הולדת, הם יופיעו כאן." />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {list.filter((b) => b.inDays > 0).slice(0, 12).map((b) => (
              <li key={b.id} className="card3d flex items-center gap-3 p-3">
                <span className="text-4xl">🎈</span>
                <div>
                  <p className="font-display text-xl font-semibold">{b.firstName}</p>
                  <p className="text-sm text-ink/65">{formatHeDate(b.birthday)} · {b.inDays === 1 ? "מחר!" : `בעוד ${b.inDays} ימים`}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
