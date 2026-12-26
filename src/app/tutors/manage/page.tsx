import { SiteFrame } from "@/components/marketing/SiteFrame";
import { TutorManage } from "@/components/tutors/TutorManage";
import { getT } from "@/lib/i18n/server";
import { boardOpen } from "@/lib/tutors/board";
import { tutorDict } from "@/lib/i18n/dict/tutors";

export async function generateMetadata() {
  const t = await getT();
  return { title: { absolute: t("הפרטים שלי בלוח המורים") + " | KitaAlef" }, robots: { index: false, follow: false }, referrer: "no-referrer" as const };
}
/** Private link from the e-mail to an imported tutor. The token is in the URL fragment, which never reaches server logs. */
export default async function Manage() {
  const [t, open] = await Promise.all([getT(), boardOpen()]);
  return (
    <SiteFrame>
      <article className="library">
        <h1>{t("הפרטים שלי בלוח המורים")}</h1>
        <TutorManage dict={tutorDict(t.locale)} open={open} />
      </article>
    </SiteFrame>
  );
}
