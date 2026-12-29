import { redirect } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { JoinPanel } from "@/components/learning/JoinPanel";
import { JoinWhy } from "@/components/learning/JoinWhy";
import { googleEnabled } from "@/lib/auth/google";
import { getT } from "@/lib/i18n/server";
import { learner } from "@/lib/learning/access";
import { safeNext } from "@/lib/learning/next-path";

export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("הרשמה חינם וכניסה") + " | KitaAlef" }, robots: { index: false, follow: true } };
}

export default async function Join({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [t, query, account] = await Promise.all([getT(), searchParams, learner()]);
  const next = safeNext(query.next);
  if (account) redirect(next);
  const login = query.mode === "login";
  return (
    <SiteFrame>
      <section className="library">
        <h1>{t(login ? "כניסה לחשבון" : "פותחים חשבון חינמי")}</h1>
        <p>{t("לוקח חצי דקה. אפשר להמשיך לקרוא באתר גם בלי חשבון.")}</p>
        <div className="join-layout">
          <JoinWhy />
          <div className="join-card"><JoinPanel next={next} google={googleEnabled()} startMode={login ? "login" : "register"} /></div>
        </div>
      </section>
    </SiteFrame>
  );
}
