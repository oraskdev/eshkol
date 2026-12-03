import { Hub, hubMeta } from "@/components/learning/Hub";
export const metadata = hubMeta("tools");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="tools" filters={await searchParams} />;
}
