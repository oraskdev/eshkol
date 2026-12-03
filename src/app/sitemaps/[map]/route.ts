import { mapXML } from "@/lib/editorial/feeds";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ map: string }> },
) {
  const { map } = await params;
  return map.endsWith(".xml")
    ? mapXML(map.slice(0, -4))
    : new Response(null, { status: 404 });
}
