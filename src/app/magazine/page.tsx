import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const generateMetadata = () =>
  localizedMetadata("/magazine", (t) =>
    publicMetadata(
      "/magazine",
      t("מגזין הלמידה | KitaAlef"),
      t("מגזין הלמידה · קריאה פתוחה בעברית."),
    ),
  );
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return <Archive channel="magazine" query={(await searchParams).q} />;
}
