import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { aiEnabled, aiModel } from "@/lib/ai/client";
import { aiAvatarEnabled } from "@/lib/avatar/pipeline";
import { formatHeDateTime } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { aiGenerateAction } from "../actions";

export const metadata = { title: "כלי AI" };

const TOOLS = [
  { kind: "story", title: "📖 סיפור הרפתקה", placeholder: "נושא: למשל טיול לירח, חג פורים בכיתה…", child: "optional" },
  { kind: "greeting", title: "💌 ברכה אישית", placeholder: "אירוע: יום הולדת / סיום משימה / החלמה מהירה", child: "required" },
  { kind: "quiz", title: "❓ חידון לכיתה א׳", placeholder: "נושא: האות ב׳, חיות, חיבור עד 10…", child: "none" },
  { kind: "coloring", title: "🎨 רעיון לדף צביעה", placeholder: "נושא: דינוזאור בחלל, אשכול ענבים שמח…", child: "none" },
] as const;

export default async function AiPage() {
  await requireZone("admin");
  const room = await getClassRoom();
  const on = aiEnabled();
  const [kids, logs, total, failed, tokens] = await Promise.all([
    prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
    prisma.aIUsageLog.findMany({ where: { classRoomId: room.id }, orderBy: { createdAt: "desc" }, take: 15, include: { user: { select: { displayName: true } } } }),
    prisma.aIUsageLog.count({ where: { classRoomId: room.id } }),
    prisma.aIUsageLog.count({ where: { classRoomId: room.id, success: false } }),
    prisma.aIUsageLog.aggregate({ where: { classRoomId: room.id }, _sum: { tokensIn: true, tokensOut: true } }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">✨ כלי AI</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric emoji={on ? "🟢" : "⚪"} label="מצב" value={on ? "פעיל" : "כבוי"} hint={on ? aiModel() : "אין OPENAI_API_KEY"} />
        <Metric emoji="📞" label="קריאות" value={total} hint={`${failed} נכשלו`} />
        <Metric emoji="🔤" label="טוקנים" value={((tokens._sum.tokensIn ?? 0) + (tokens._sum.tokensOut ?? 0)).toLocaleString("he-IL")} />
        <Metric emoji="🧒" label="אווטאר AI מתמונה" value={aiAvatarEnabled() ? "פעיל" : "כבוי"} hint="AVATAR_AI_ENABLED" />
      </div>
      {!on ? (
        <EmptyState emoji="🔌" title="AI לא מוגדר" text="האפליקציה עובדת מצוין גם בלי AI: אפשר לכתוב סיפורים, משימות וברכות ידנית ב״תוכן ומשחקים״. להפעלה — מוסיפים OPENAI_API_KEY במשתני הסביבה." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((t) => (
            <Panel key={t.kind} title={t.title}>
              <ActionForm action={aiGenerateAction} submit="יצירה ✨" submitClass="btn3d btn-candy btn-sm self-start">
                <input type="hidden" name="kind" value={t.kind} />
                <input name="theme" maxLength={120} required={t.kind !== "greeting"} placeholder={t.placeholder} className="field" />
                {t.child !== "none" && (
                  <select name="childId" required={t.child === "required"} className="field" aria-label="ילד/ה" defaultValue="">
                    <option value="">{t.child === "required" ? "בחירת ילד/ה" : "לכל הכיתה (או בחרו ילד/ה לסיפור אישי)"}</option>
                    {kids.map((k) => <option key={k.id} value={k.id}>{k.firstName} {k.lastName ?? ""}</option>)}
                  </select>
                )}
              </ActionForm>
            </Panel>
          ))}
        </div>
      )}
      <p className="text-sm text-ink/60">🛡️ כל תוצר AI עובר סינון בטיחות אוטומטי ונשמר כ<b>טיוטה</b>. שום דבר לא מגיע לילדים לפני שעברתם עליו ופרסמתם ב״תוכן ומשחקים״. ל־AI נשלח רק שם פרטי — אף פעם לא תמונות או פרטים מזהים.</p>
      <Panel title="📜 שימוש אחרון">
        {logs.length === 0 ? <p className="text-ink/60">עוד לא בוצעו קריאות.</p> : (
          <table className="table-admin">
            <thead><tr><th>מתי</th><th>סוג</th><th>מי</th><th>טוקנים</th><th>תוצאה</th></tr></thead>
            <tbody>{logs.map((l) => <tr key={l.id}><td className="text-xs">{formatHeDateTime(l.createdAt)}</td><td>{l.kind}</td><td>{l.user?.displayName ?? "—"}</td><td>{l.tokensIn + l.tokensOut}</td><td>{l.success ? "✅" : <span className="text-xs text-rose-600">{l.error}</span>}</td></tr>)}</tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
