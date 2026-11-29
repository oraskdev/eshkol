import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth/session";
import { sign } from "@/lib/auth/tokens";
import { GateForm } from "./GateForm";

export const metadata = { title: "אזור הורים" };
export const dynamic = "force-dynamic";

export default async function GatePage() {
  const auth = await requireAuth();
  if (auth.childDevice) {
    return (
      <div className="card3d mx-auto flex max-w-sm flex-col items-center gap-3 p-6 text-center">
        <span className="text-6xl">📱</span>
        <h1 className="text-3xl font-bold text-grape-800">זה המכשיר של הילד/ה</h1>
        <p className="text-ink/70">אזור ההורים נפתח רק מהמכשיר של ההורה, עם האימייל והסיסמה.</p>
        <Link href="/world" className="btn3d">חזרה לעולם</Link>
      </div>
    );
  }
  const user = await prisma.user.findUniqueOrThrow({ where: { id: auth.userId }, select: { passwordHash: true } });
  // Google-only accounts get a grown-up arithmetic question instead.
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const challenge = user.passwordHash ? null : { question: `${a} × ${b}`, token: sign(`${a * b}:${Date.now() + 5 * 60_000}`) };
  return (
    <div className="card3d mx-auto flex max-w-sm flex-col items-center gap-3 p-6 text-center">
      <span className="text-6xl">🔒</span>
      <h1 className="text-3xl font-bold text-grape-800">רק למבוגרים</h1>
      <p className="text-ink/70">{challenge ? "כדי לעבור לאזור ההורים, פתרו את התרגיל:" : "כדי לעבור לאזור ההורים צריך להקליד את סיסמת ההורה."}</p>
      <GateForm challenge={challenge} />
      <Link href="/world" className="text-grape-600 underline">חזרה לעולם</Link>
    </div>
  );
}
