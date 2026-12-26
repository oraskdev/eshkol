import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { RedeemLink } from "@/components/learning/AccountPrivacy";
import { getT } from "@/lib/i18n/server";
export default async function Page({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  if (!["verify", "reset", "delete", "unsubscribe"].includes(kind)) notFound();
  const t = await getT();
  return (
    <SiteFrame>
      <section className="library">
        <h1>
          {t(kind === "unsubscribe"
            ? "ביטול דיוור"
            : kind === "verify"
              ? "אימות אימייל"
              : kind === "reset"
                ? "איפוס סיסמה"
                : "מחיקת חשבון הלמידה")}
        </h1>
        <p>
          {t(kind === "delete"
            ? "אישור המחיקה יסיר את חשבון הלמידה, השמירות, הדירוגים והיסטוריית הפעילות."
            : "השלימו את הפעולה בחשבון הלמידה של KitaAlef.")}
        </p>
        <RedeemLink kind={kind} />
        {kind === "verify" && (
          <p>
            <Link href="/tutors/join">{t("שלחתם מודעה של מורה פרטי? לעמוד המודעה")}</Link>
          </p>
        )}
        <Link href="/learn">{t("חזרה לספריית הלמידה")}</Link>
      </section>
    </SiteFrame>
  );
}
