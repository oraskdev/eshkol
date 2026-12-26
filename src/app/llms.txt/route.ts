import { guides, guidePath } from "@/lib/activity-guides";
import { SALES, SITE } from "@/lib/public-site";
export const dynamic = "force-static";
export function GET() {
  const lines = ["# KitaAlef", "", "> כל ישראל לומדת. ספריית למידה ציבורית בעברית. בנוסף מוצעת אפליקציה כיתתית אישית בעברית לוועדי הורים ולצוותי חינוך בכיתות א׳–י״ב. לכל ילד פרופיל אישי והישגים, ובחירה אם לשתף מדליה עם הכיתה.", "",
    "## מידע ציבורי", "", `- [ספריית הלמידה](${SITE}/learn)`, `- [אפליקציה לכיתה](${SITE}/custom-apps)`, `- [דף הבית](${SITE}/): פורטל הלמידה.`,
    `- [דפי עבודה לפי גיל, מקצוע ורמה](${SITE}/worksheets)`,
    `- [תרגול אנגלית לכיתה א׳](${SITE}/worksheets/collections/grade-1/english)`,
    `- [חדשות חינוך](${SITE}/news)`, `- [לוחות לימודים](${SITE}/calendars)`,
    `- [איך זה עובד](${SITE}/about)`, `- [רעיונות לוועד](${SITE}/class-committee-ideas)`,
    `- [מורים פרטיים: הצטרפות בחינם](${SITE}/tutors): הרשמה מוקדמת של מורים פרטיים, מתחילים בהכנה לכיתה א׳. בעברית, בערבית, באנגלית וברוסית.`,
    ...guides.map(g => `- [${g.title}](${SITE}${guidePath(g)}): ${g.description}`),
    "", `קשר: ${SALES}`, `מפת האתר: ${SITE}/sitemap.xml`, ""];
  return new Response(lines.join("\n"),{headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
