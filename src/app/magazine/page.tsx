import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { MAGAZINE_SEARCH } from "@/lib/seo-copy";
export const generateMetadata = () =>
  localizedMetadata("/magazine", (t) =>
    publicMetadata(
      "/magazine",
      t.locale === "he" ? MAGAZINE_SEARCH[0] : t("מגזין הלמידה | KitaAlef"),
      t.locale === "he" ? MAGAZINE_SEARCH[1] : t("מגזין הלמידה · קריאה פתוחה בעברית."),
    ),
  );
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return <Archive channel="magazine" query={(await searchParams).q} />;
}
