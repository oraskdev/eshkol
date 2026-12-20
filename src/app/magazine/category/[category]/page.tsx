import { resultMetadata } from "@/lib/learning/result-pages";
import { firstQuery, type Filters } from "@/lib/seo/catalog-filters";
import { notFound } from "next/navigation";
import { Archive } from "@/components/editorial/Archive";
import { categories, type Category } from "@/lib/editorial/categories";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Filters>;
};
async function which(p: Props["params"]) {
  const { category } = await p;
  if (!Object.hasOwn(categories, category)) notFound();
  return category as Category;
}
export async function generateMetadata({ params, searchParams }: Props) {
  const c = await which(params);
  const path = "/magazine/category/" + c;
  const metadata = await localizedMetadata(path, (t) => {
    const name = t(categories[c][0]);
    return publicMetadata(
      path,
      name + " · " + t("מגזין KitaAlef"),
      t("מדריכים מעשיים בנושא") + " " + name + t(", כולל דוגמאות ותרגול."),
    );
  });
  return resultMetadata(metadata, path, await searchParams);
}
export default async function Page({ params, searchParams }: Props) {
  return (
    <Archive
      channel="magazine"
      category={await which(params)}
      query={firstQuery((await searchParams).q)}
    />
  );
}
