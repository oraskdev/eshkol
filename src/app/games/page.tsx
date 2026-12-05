import { Hub } from "@/components/learning/Hub";
import { centers } from "@/lib/learning/catalog";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata() {
  const [title, desc] = centers.games;
  return localizedMetadata("/games", (t) => publicMetadata("/games", t(title) + " | KitaAlef", t(desc)));
}
export default function Page() {
  return <Hub center="games" filters={{}} />;
}
