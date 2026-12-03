import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { RedeemLink } from "@/components/learning/AccountPrivacy";
export default async function Page({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  if (!["verify", "reset", "delete", "unsubscribe"].includes(kind)) notFound();
  return (
    <SiteFrame>
      <section className="library">
        <h1>
          {kind === "unsubscribe"
            ? "ביטול דיוור"
            : kind === "verify"
              ? "אימות אימייל"
              : kind === "reset"
                ? "איפוס סיסמה"
                : "מחיקת חשבון הלמידה"}
        </h1>
        <p>
          {kind === "delete"
            ? "אישור המחיקה יסיר את חשבון הלמידה, השמירות, הדירוגים והיסטוריית הפעילות."
            : "השלימו את הפעולה בחשבון הלמידה של KitaAlef."}
        </p>
        <RedeemLink kind={kind} />
        <Link href="/learn">חזרה לספריית הלמידה</Link>
      </section>
    </SiteFrame>
  );
}
