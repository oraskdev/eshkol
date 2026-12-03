import { Hub, hubMeta } from "@/components/learning/Hub";
export const metadata = hubMeta("worksheets");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="worksheets" filters={await searchParams} />;
}
