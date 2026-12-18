import { Hub } from "@/components/learning/Hub";
import { hubSearchCopy } from "@/lib/learning/catalog";
import { publicMetadata } from "@/lib/public-site";
import { localizedMetadata } from "@/lib/i18n/metadata";
export async function generateMetadata() {
  return localizedMetadata("/games", (t) => publicMetadata("/games", ...hubSearchCopy("games", t)));
}
export default function Page() {
  return <Hub center="games" filters={{}} />;
}
