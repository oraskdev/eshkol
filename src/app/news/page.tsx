import { resultMetadata } from "@/lib/learning/result-pages";
import { firstQuery, type Filters } from "@/lib/seo/catalog-filters";
import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
type NewsProps = { searchParams: Promise<Filters> };

export async function generateMetadata({ searchParams }: NewsProps) {
  const metadata = await localizedMetadata("/news", (t) =>
    publicMetadata(
      "/news",
      t("חדשות החינוך והלמידה | KitaAlef"),
      t("עדכונים ממקורות ראשוניים וקישורים להתנסות בכיתה."),
    ),
  );
  return resultMetadata(metadata, "/news", await searchParams);
}

export default async function Page({ searchParams }: NewsProps) {
  const { q } = await searchParams;
  return <Archive channel="news" query={firstQuery(q)} />;
}
