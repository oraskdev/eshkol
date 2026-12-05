import { Hub, hubMeta } from "@/components/learning/Hub";
import { localizedMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata({searchParams}: {searchParams: Promise<Record<string,string>>}) {
  const base = await localizedMetadata("/learn", (t) => hubMeta("learn", t));
  return Object.values(await searchParams).some(Boolean) ? {...base, robots: {index:false,follow:true}} : base;
}
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="learn" filters={await searchParams} />;
}
