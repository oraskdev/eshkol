import { indexXML } from "@/lib/editorial/feeds";
export const dynamic = "force-dynamic";
export function GET() {
  return indexXML();
}
