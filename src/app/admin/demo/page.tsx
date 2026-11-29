import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { demoAction } from "../actions";

export const metadata = { title: "נתוני דוגמה" };

const TOOLS = [
  { op: "children", emoji: "🧒", title: "10 ילדי דוגמה", text: "מוסיף 10 שורות ״ילד/ה 1…10״ עם קודי הזמנה — לבדיקת התהליך. מסומנים ״דוגמה״.", cls: "btn-sky" },
  { op: "content", emoji: "📚", title: "תוכן דוגמה", text: "סיפורים, משימות והודעות לדוגמה — רק אם הסוג ריק.", cls: "btn-leaf" },
  { op: "catalog", emoji: "🔄", title: "סנכרון קטלוג", text: "מעדכן את טבלאות המשחקים וההישגים לפי הקוד (אחרי הוספת משחק).", cls: "" },
  { op: "clear-placeholders", emoji: "🧹", title: "ניקוי ילדי דוגמה", text: "מוחק ילדי דוגמה שעוד לא נרשמו.", cls: "btn-candy" },
];

export default async function DemoPage() {
  await requireZone("admin");
  const room = await getClassRoom();
  const [kids, placeholders, stories, missions] = await Promise.all([
    prisma.childProfile.count({ where: { classRoomId: room.id } }),
    prisma.childProfile.count({ where: { classRoomId: room.id, isPlaceholder: true } }),
    prisma.story.count({ where: { classRoomId: room.id } }),
    prisma.mission.count({ where: { classRoomId: room.id } }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🧪 נתוני דוגמה וכלי התחלה</h1>
      <p className="text-ink/65">כרגע במערכת: {kids} תלמידים ({placeholders} דוגמה) · {stories} סיפורים · {missions} משימות.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <Panel key={t.op} title={`${t.emoji} ${t.title}`}>
            <p className="mb-3 text-sm text-ink/65">{t.text}</p>
            <ActionForm action={demoAction} submit="הפעלה" submitClass={`btn3d btn-sm self-start ${t.cls}`}>
              <input type="hidden" name="op" value={t.op} />
            </ActionForm>
          </Panel>
        ))}
      </div>
      <Panel title="🏫 כיתות נוספות בעתיד">
        <p className="text-sm text-ink/70">מבנה הנתונים כבר תומך בריבוי כיתות (כל תלמיד, משימה, סיפור והגדרה שייכים ל־ClassRoom). כרגע פעילה כיתה אחת. הרחבה לכיתות נוספות מתוארת ב־README.</p>
      </Panel>
    </div>
  );
}
