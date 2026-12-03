import { notFound } from "next/navigation";
import { Archive } from "@/components/editorial/Archive";
import { categories, type Category } from "@/lib/editorial/categories";
import { publicMetadata } from "@/lib/public-site";
type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string }>;
};
async function which(p: Props["params"]) {
  const { category } = await p;
  if (!Object.hasOwn(categories, category)) notFound();
  return category as Category;
}
export async function generateMetadata({ params }: Props) {
  const c = await which(params);
  return publicMetadata(
    "/magazine/category/" + c,
    categories[c][0] + " · מגזין KitaAlef",
    "מדריכים מעשיים בנושא " + categories[c][0] + ", כולל דוגמאות ותרגול.",
  );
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
