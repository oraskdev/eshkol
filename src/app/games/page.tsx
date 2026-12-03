import { Hub, hubMeta } from "@/components/learning/Hub";
export const metadata = hubMeta("games");
export default function Page() {
  return <Hub center="games" filters={{}} />;
}
