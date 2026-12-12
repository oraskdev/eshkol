import { resultMetadata } from "@/lib/learning/result-pages";
import { notFound } from "next/navigation";
import { centers, type Center } from "@/lib/learning/catalog";
import { Hub, hubMeta } from "@/components/learning/Hub";
import { localizedMetadata } from "@/lib/i18n/metadata";
type Props = {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string>>;
};
async function section(params: Props["params"]) {
  const { section } = await params;
  if (!Object.hasOwn(centers, section)) notFound();
  return section as Center;
}
export async function generateMetadata({ params, searchParams }: Props) {
  const center = await section(params);
  const metadata = await localizedMetadata("/" + center, (t) => hubMeta(center, t));
  if (center === "calendars") {
    const filters = await searchParams;
    if (filters.q || filters.on || filters.through) return { ...metadata, robots: { index: false, follow: true } };
  }
  if (["calendars", "tools", "calculators", "games"].includes(center)) return metadata;
  return resultMetadata(metadata, "/" + center, await searchParams);
}
export default async function CenterPage({ params, searchParams }: Props) {
  return <Hub center={await section(params)} filters={await searchParams} />;
}
