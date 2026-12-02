import { guides, guidePath } from "@/lib/activity-guides";
import { SALES, SITE } from "@/lib/public-site";
export const dynamic = "force-static";
export function GET() {
  const lines = ["# KitaAlef", "", "> אפליקציה כיתתית אישית בעברית לוועדי הורים ולצוותי חינוך בכיתות א׳–י״ב. לכל ילד פרופיל אישי והישגים, ובחירה אם לשתף מדליה עם הכיתה.", "",
    "## מידע ציבורי", "", `- [דף הבית](${SITE}/): הצצה לפרופיל ובקשת הצעה.`,
    `- [איך זה עובד](${SITE}/about)`, `- [רעיונות לוועד](${SITE}/class-committee-ideas)`,
    ...guides.map(g => `- [${g.title}](${SITE}${guidePath(g)}): ${g.description}`),
    "", `קשר: ${SALES}`, `מפת האתר: ${SITE}/sitemap.xml`, ""];
  return new Response(lines.join("\n"),{headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
