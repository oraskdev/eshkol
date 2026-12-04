import { Hub, hubMeta } from "@/components/learning/Hub";
export async function generateMetadata({searchParams}: {searchParams: Promise<Record<string,string>>}) {
  const base = hubMeta("worksheets");
  return Object.values(await searchParams).some(Boolean) ? {...base, robots: {index:false,follow:true}} : base;
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="worksheets" filters={await searchParams} />;
}
