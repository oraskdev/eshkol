import { notFound } from "next/navigation";
import { Archive } from "@/components/editorial/Archive";
import { categories, type Category } from "@/lib/editorial/categories";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};
async function which(p: Props["params"]) {
  const { category } = await p;
  if (!Object.hasOwn(categories, category)) notFound();
  return category as Category;
}
export async function generateMetadata({ params }: Props) {
  const c = await which(params);
  const path = "/magazine/category/" + c;
  return localizedMetadata(path, (t) => {
    const name = t(categories[c][0]);
    return publicMetadata(
      path,
      name + " · " + t("מגזין KitaAlef"),
      t("מדריכים מעשיים בנושא") + " " + name + t(", כולל דוגמאות ותרגול."),
    );
  });
}
export default async function Page({ params, searchParams }: Props) {
  return (
    <Archive
      channel="magazine"
      category={await which(params)}
      query={(await searchParams).q}
    />
  );
}
