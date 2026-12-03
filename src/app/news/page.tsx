import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
export const metadata = publicMetadata(
  "/news",
  "חדשות החינוך והלמידה | KitaAlef",
  "חדשות החינוך והלמידה · קריאה פתוחה בעברית.",
);
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return <Archive channel="news" query={(await searchParams).q} />;
}
