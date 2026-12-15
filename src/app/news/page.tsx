import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
type NewsProps = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: NewsProps) {
  const metadata = await localizedMetadata("/news", (t) =>
    publicMetadata(
      "/news",
      t("חדשות החינוך והלמידה | KitaAlef"),
      t("עדכונים ממקורות ראשוניים וקישורים להתנסות בכיתה."),
    ),
  );
  return (await searchParams).q === undefined
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } };
}

export default async function Page({ searchParams }: NewsProps) {
  const { q } = await searchParams;
  return <Archive channel="news" query={Array.isArray(q) ? q[0] : q} />;
}
