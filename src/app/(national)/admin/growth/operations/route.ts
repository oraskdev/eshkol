import { getAuth } from "@/lib/auth/session";
import { editorialProgress } from "@/lib/editorial/progress";
export const dynamic = "force-dynamic";
const headers = {"X-Robots-Tag":"noindex","Cache-Control":"private, no-store"};
export async function GET() {
  const auth = await getAuth();
  if (!auth?.isSuperAdmin || auth.activeRole !== "ADMIN") return new Response(null,{status:auth?403:401,headers});
  return Response.json(await editorialProgress(),{headers});
}
