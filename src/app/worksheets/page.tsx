import { resultMetadata } from "@/lib/learning/result-pages";
import { Hub } from "@/components/learning/Hub";
import { centers } from "@/lib/learning/catalog";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata({searchParams}: {searchParams: Promise<Record<string,string>>}) {
  const [title, desc] = centers.worksheets;
  const base = await localizedMetadata("/worksheets", (t) => publicMetadata("/worksheets", t(title) + " | KitaAlef", t(desc)));
  return resultMetadata(base, "/worksheets", await searchParams);
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="worksheets" filters={await searchParams} />;
}
