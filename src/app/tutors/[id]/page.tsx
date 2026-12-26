import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { notStated, SafetyTips, tutorFacts } from "@/components/tutors/Facts";
import { TutorContact } from "@/components/tutors/TutorContact";
import s from "@/components/tutors/tutors.module.css";
import { googleEnabled } from "@/lib/auth/google";
import { tutorDict } from "@/lib/i18n/dict/tutors";
import { getT } from "@/lib/i18n/server";
import { learner } from "@/lib/learning/access";
import { boardAd, boardView } from "@/lib/tutors/board";
import { SUBJECTS } from "@/lib/tutors/options";

export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("פנייה למורה פרטי") + " | KitaAlef" }, robots: { index: false, follow: true } };
}

/** One tutor. Visitors see the public details; the name, the text and the form need a free account. */
export default async function Tutor({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, t, view, account] = await Promise.all([params, getT(), boardView(), learner()]);
  const ad = view === "closed" ? null : await boardAd(id, !!account);
  if (!ad) notFound();
  return (
    <SiteFrame>
      <article className={"library " + s.page}>
        <nav aria-label={t("נתיב ניווט")}><Link href="/">{t("בית")}</Link> / <Link href={"/tutors" + (view === "preview" ? "?preview=1" : "")}>{t("מורים פרטיים")}</Link></nav>
        <h1>{ad.subjects.map((k) => t(SUBJECTS[k])).join(", ")}</h1>
        {ad.name && <p><strong><bdi>{ad.name}</bdi></strong></p>}
        <ul>{tutorFacts(ad, t, t.locale).map((x, i) => <li key={i}>{x}</li>)}</ul>
        {notStated(ad, t) && <p className={s.hint}>{notStated(ad, t)}</p>}
        {ad.description && <p dir="auto" className={s.text}>{ad.description}</p>}
        {view === "preview" && <p className={s.hint}>{t("תצוגה מקדימה: אי אפשר לשלוח פניות עד שהלוח ייפתח להורים.")}</p>}
        <div className={s.join}>
          <TutorContact dict={tutorDict(t.locale)} id={ad.id} byPhone={!!ad.byPhone} account={account && { email: account.email, verified: !!account.verifiedAt }} google={googleEnabled()} />
        </div>
        <SafetyTips t={t} />
      </article>
    </SiteFrame>
  );
}
