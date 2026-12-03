import { Archive } from "@/components/editorial/Archive";
import { publicMetadata } from "@/lib/public-site";
export const metadata = publicMetadata(
  "/magazine",
  "מגזין הלמידה | KitaAlef",
  "מגזין הלמידה · קריאה פתוחה בעברית.",
);
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return <Archive channel="magazine" query={(await searchParams).q} />;
}
