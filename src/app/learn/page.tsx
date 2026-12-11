import { resultMetadata } from "@/lib/learning/result-pages";
import { Hub, hubMeta } from "@/components/learning/Hub";
import { localizedMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata({searchParams}: {searchParams: Promise<Record<string,string>>}) {
  const base = await localizedMetadata("/learn", (t) => hubMeta("learn", t));
  return resultMetadata(base, "/learn", await searchParams);
}
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="learn" filters={await searchParams} />;
}
