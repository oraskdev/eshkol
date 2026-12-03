import { Hub, hubMeta } from "@/components/learning/Hub";
export const metadata = hubMeta("learn");
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <Hub center="learn" filters={await searchParams} />;
}
