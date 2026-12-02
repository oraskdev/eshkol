import { redirect } from "next/navigation";
import { PublicShell } from "@/components/ui/PublicShell";
import { readInviteCookie } from "@/lib/onboarding-cookie";
import { AccountForm } from "./AccountForm";
import { GoogleButton, OrDivider } from "@/components/ui/GoogleButton";
import { googleEnabled } from "@/lib/auth/google";

export const metadata = { title: "יצירת חשבון" };

export default async function AccountPage() {
  if (!(await readInviteCookie())) redirect("/invite?e=expired");
  return (
    <PublicShell title="חשבון הורה" subtitle="כך תיכנסו בפעמים הבאות" emoji="👨‍👩‍👧" step={3}>
      {googleEnabled() && (<><GoogleButton label="המשך עם Google (הכי מהיר)" /><OrDivider /></>)}
      <p className="mb-3 text-sm">מסירת פרטי ההורה לכיתה אלף קום נעשית לבחירתכם ונדרשת לפתיחת חשבון, לניהול ההזמנה ולתקשורת עם המשפחה. בלי הפרטים לא ניתן לפתוח חשבון. <a className="underline" href="/privacy">מידע על ספקים, עיון ותיקון ויצירת קשר</a></p>
      <AccountForm />
    </PublicShell>
  );
}
