import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PublicShell } from "@/components/ui/PublicShell";
import { readInviteCookie } from "@/lib/onboarding-cookie";
import { childName } from "@/lib/display";
import { connectChildDeviceAction } from "../actions";
import { getAuth } from "@/lib/auth/session";

export const metadata = { title: "המכשיר של הילד/ה" };

/** Second use of an invite code: connect the child's own device in locked child mode. */
export default async function DevicePage() {
  const inviteId = await readInviteCookie();
  if (!inviteId) redirect("/invite?e=expired");
  const invite = await prisma.inviteCode.findUnique({ where: { id: inviteId }, include: { child: true } });
  if (!invite || invite.status !== "USED" || invite.childDeviceUsedAt || invite.child.onboardingStep < 5) redirect("/invite?e=device");
  const name = childName(invite.child);
  const auth = await getAuth();
  const grownUpHere = !!auth && !auth.childView;
  return (
    <PublicShell title={`המכשיר של ${name}?`} emoji="📱">
      <p className="mb-4 text-center text-lg">ההורה כבר נרשם עם הקוד הזה. אפשר לחבר עכשיו את <b>המכשיר הזה</b> כמכשיר של {name}.</p>
      <ul className="mb-5 flex flex-col gap-2 rounded-3xl bg-grape-50 p-4 text-ink/80">
        <li>🎮 נכנסים ישר לעולם — בלי אימייל ובלי סיסמה.</li>
        <li>🔒 המכשיר נעול במצב ילדים: אין גישה לאזור ההורים, לתמונה או להגדרות.</li>
        <li>☝️ הקוד מחבר מכשיר אחד. ההורה יכול לנתק ולחבר מחדש מ״אזור ההורים ← הגדרות״.</li>
      </ul>
      {grownUpHere && (
        <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-center text-amber-800">⚠️ במכשיר הזה מחובר כבר חשבון של הורה. כדי לחבר את המכשיר של {name}, מקלידים את הקוד במכשיר שלו/ה.</p>
      )}
      <form action={connectChildDeviceAction} className="flex flex-col gap-3">
        <button name="answer" value="yes" className="btn3d btn-leaf text-xl">כן, זה המכשיר של {name} 🚀</button>
        <button name="answer" value="no" className="btn3d btn-ghost btn-sm">לא, ביטול</button>
      </form>
      <p className="mt-4 text-center text-sm text-ink/60">הורים? נכנסים מ״כניסה להורים״ עם האימייל והסיסמה.</p>
    </PublicShell>
  );
}
