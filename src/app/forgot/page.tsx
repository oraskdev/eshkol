import Link from "next/link";
import { PublicShell } from "@/components/ui/PublicShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { forgotAction } from "./actions";

export const metadata = { title: "שכחתי סיסמה" };

export default function ForgotPage() {
  return (
    <PublicShell title="שכחתי סיסמה" subtitle="נשלח קישור לאיפוס לכתובת האימייל שלך" emoji="📬">
      <ActionForm action={forgotAction} submit="שלחו לי קישור" submitClass="btn3d" className="flex flex-col gap-4" resetOnOk>
        <div>
          <label className="label" htmlFor="email">אימייל</label>
          <input id="email" name="email" type="email" dir="ltr" required autoComplete="email" className="field" />
        </div>
      </ActionForm>
      <p className="mt-5 text-center text-sm"><Link href="/login" className="font-semibold text-grape-600 underline">חזרה לכניסה</Link></p>
    </PublicShell>
  );
}
