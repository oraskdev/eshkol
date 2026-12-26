import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { TutorJoin } from "@/components/tutors/TutorJoin";
import { googleEnabled } from "@/lib/auth/google";
import { getT } from "@/lib/i18n/server";
import { tutorDict } from "@/lib/i18n/dict/tutors";
import { learner } from "@/lib/learning/access";
import { myAds } from "@/lib/tutors/ads";
import { boardOpen } from "@/lib/tutors/board";
import { utmToken } from "@/lib/growth/signals";

export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("הצטרפות מורה פרטי") + " | KitaAlef" }, robots: { index: false, follow: true } };
}

export default async function Join({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [t, account, query, open] = await Promise.all([getT(), learner(), searchParams, boardOpen()]);
  const ads = account ? await myAds(account) : [];
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label={t("נתיב ניווט")}><Link href="/">{t("בית")}</Link> / <Link href="/tutors">{t("מורים פרטיים")}</Link></nav>
        <h1>{t("הצטרפות מורה פרטי")}</h1>
        <TutorJoin
          dict={tutorDict(t.locale)}
          account={account && { email: account.email, verified: !!account.verifiedAt }}
          ads={ads}
          google={googleEnabled()}
          open={open}
          channel={utmToken(query.utm_source)}
        />
      </article>
    </SiteFrame>
  );
}
