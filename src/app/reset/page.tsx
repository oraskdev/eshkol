import Link from "next/link";
import { PublicShell } from "@/components/ui/PublicShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { resetAction } from "../forgot/actions";

export const metadata = { title: "סיסמה חדשה", referrer: "no-referrer" as const };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <PublicShell title="בוחרים סיסמה חדשה" emoji="🔑">
      {token ? (
        <ActionForm action={resetAction} submit="שמירת הסיסמה" submitClass="btn3d" className="flex flex-col gap-4">
          <input type="hidden" name="token" value={token} />
          <div>
            <label className="label" htmlFor="password">סיסמה חדשה <span className="font-normal text-ink/50">(8 תווים לפחות)</span></label>
            <input id="password" name="password" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="password2">שוב את הסיסמה</label>
            <input id="password2" name="password2" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className="field" />
          </div>
        </ActionForm>
      ) : (
        <p className="text-center text-ink/70">הקישור חסר או לא תקין.</p>
      )}
      <p className="mt-5 text-center text-sm"><Link href="/login" className="font-semibold text-grape-600 underline">לכניסה</Link></p>
    </PublicShell>
  );
}
