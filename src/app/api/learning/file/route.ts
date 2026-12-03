import {publicationAction,sectionsOf} from "@/lib/editorial/read";
import { learner, json } from "@/lib/learning/access";
import { findResource } from "@/lib/learning/catalog";
import { worksheetPDF } from "@/lib/learning/pdf";
import { rateLimit } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const account = await learner();
  if (!account) return json({ error: "authentication_required" }, 401);
  const u = new URL(req.url),
    key=u.searchParams.get("slug")||"",article=await publicationAction(key),
    r = article?{slug:key,title:article.title,intro:article.intro,subject:"",example:"",centers:[],band:""}:findResource(key);
  if (!r) return json({}, 404);
  if (!rateLimit("learning-pdf:" + account.id, 30, 60000)) return json({}, 429);
  return new Response(new Uint8Array(await worksheetPDF(r,article?{...article,sections:sectionsOf(article.sections)}:undefined)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        (u.searchParams.get("mode") === "print" ? "inline" : "attachment") +
        '; filename="KitaAlef-' +
        r.slug +
        '.pdf"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, noarchive",
    },
  });
}
