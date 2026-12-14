import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const generateMetadata = () =>
  localizedMetadata("/news", (t) =>
    publicMetadata(
      "/news",
      t("חדשות החינוך והלמידה | KitaAlef"),
      t("עדכונים ממקורות ראשוניים וקישורים להתנסות בכיתה."),
    ),
  );
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return <Archive channel="news" query={(await searchParams).q} />;
}
