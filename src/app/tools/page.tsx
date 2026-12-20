import { resultMetadata } from "@/lib/learning/result-pages";
import type { Filters } from "@/lib/seo/catalog-filters";
import { Hub, hubMeta } from "@/components/learning/Hub";
export async function generateMetadata({ searchParams }: { searchParams: Promise<Filters> }) {
  return resultMetadata(hubMeta("tools"), "/tools", await searchParams);
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="tools" filters={await searchParams} />;
}
