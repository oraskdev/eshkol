import { resultMetadata } from "@/lib/learning/result-pages";
import { firstQuery, type Filters } from "@/lib/seo/catalog-filters";
import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { MAGAZINE_SEARCH } from "@/lib/seo-copy";
export async function generateMetadata({ searchParams }: { searchParams: Promise<Filters> }) {
  const metadata = await localizedMetadata("/magazine", (t) =>
    publicMetadata(
      "/magazine",
      t.locale === "he" ? MAGAZINE_SEARCH[0] : t("מגזין הלמידה | KitaAlef"),
      t.locale === "he" ? MAGAZINE_SEARCH[1] : t("מגזין הלמידה · קריאה פתוחה בעברית."),
    ),
  );
  return resultMetadata(metadata, "/magazine", await searchParams);
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  return <Archive channel="magazine" query={firstQuery((await searchParams).q)} />;
}
