import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/ui/PublicShell";
import { getAuth } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { LoginForm } from "./LoginForm";
import { GoogleButton, OrDivider } from "@/components/ui/GoogleButton";
import { googleEnabled } from "@/lib/auth/google";

export const metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  const auth = await getAuth();
  if (auth && !e) redirect(homeFor(auth.activeRole));
  return (
    <PublicShell title="כניסה להורים" subtitle="גם המורה והמנהל נכנסים מכאן" emoji="🔑">
      <p className="mb-4 rounded-2xl bg-sky-50 px-4 py-3 text-center text-sky-900">
        כאן נכנסים רק לכיתה פרטית.{" "}
        <Link href="/join?mode=login" className="font-bold underline">לחשבון של אתר KitaAlef – הרשמה וכניסה</Link>
      </p>
      {e === "nochild" && (
        <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">החשבון הזה לא מקושר כרגע לילד/ה. פנו למנהל הכיתה לקבלת קוד הזמנה חדש.</p>
      )}
      {e === "google" && <p className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-rose-700">הכניסה עם Google לא הצליחה. נסו שוב.</p>}
      {e === "google_noaccount" && <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-amber-800">לא מצאנו חשבון לכתובת ה־Google הזו. בפעם הראשונה נכנסים עם קוד הזמנה, ואז אפשר לבחור ב־Google.</p>}
      {googleEnabled() && (<><GoogleButton /><OrDivider /></>)}
      <LoginForm />
      <div className="mt-6 rounded-2xl bg-grape-50 p-4 text-center">
        <p className="mb-2 font-semibold text-grape-800">פעם ראשונה כאן?</p>
        <Link href="/invite" className="btn3d btn-sun btn-sm">יש לי קוד הזמנה 🎟️</Link>
      </div>
    </PublicShell>
  );
}
