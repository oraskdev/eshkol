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
export async function generateMetadata({ params }: Props) {
  const center = await section(params);
  return localizedMetadata("/" + center, (t) => hubMeta(center, t));
}
export default async function CenterPage({ params, searchParams }: Props) {
  return <Hub center={await section(params)} filters={await searchParams} />;
}
