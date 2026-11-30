import Link from "next/link";
import { PublicShell } from "@/components/ui/PublicShell";
import { InviteForm } from "./InviteForm";

export const metadata = { title: "קוד הזמנה" };

export default async function InvitePage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <PublicShell title="יש לכם קוד הזמנה?" subtitle="הקוד עובד פעמיים: פעם אחת להורה, ופעם אחת למכשיר של הילד/ה" emoji="🎟️" step={1}>
      {e === "mismatch" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">אין בעיה. בדקו שוב את הקוד שקיבלתם או פנו למנהל הכיתה.</p>}
      {e === "grownup" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">המכשיר הזה כבר מחובר כמכשיר של הורה, ולכן לא חיברנו אותו כמכשיר של הילד/ה. מקלידים את הקוד במכשיר של הילד/ה עצמו/ה.</p>}
      {e === "busy" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">יותר מדי ניסיונות מהרשת הזו. נסו שוב בעוד כמה דקות.</p>}
      {e === "device" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">לא הצלחנו לחבר את המכשיר — ייתכן שכבר חובר מכשיר עם הקוד הזה. אפשר לאפס מ״אזור ההורים ← הגדרות״.</p>}
      {e === "expired" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">עבר קצת זמן… הקלידו שוב את הקוד כדי להמשיך.</p>}
      <InviteForm />
      <p className="mt-5 text-center text-sm text-ink/60">
        כבר נרשמתם? <Link href="/login" className="font-semibold text-grape-600 underline">כניסה להורים</Link>
      </p>
    </PublicShell>
  );
}
