import { unstable_cache } from "next/cache";
import { readGa4Report } from "@/lib/growth/ga4";

const ga4Report = unstable_cache(readGa4Report, ["national-ga4-report-v2"], { revalidate: 300 });

export async function AnalyticsComparison({ first, last }: { first: string; last: string }) {
  const report = await ga4Report(first, last);
  const messages = {
    property: "להצגת נתוני Google יש להגדיר את מספר הנכס GA4_PROPERTY_ID.",
    credentials: "חסרים פרטי חשבון שירות לקריאת הנתונים מ־Google Analytics.",
    "api-disabled": "יש להפעיל את Google Analytics Data API בפרויקט של חשבון השירות.",
    permission: "Google דחתה את הבקשה. בדקו הרשאת צפייה בנכס והפעלה של Analytics Data API.",
    unavailable: "לא התקבל דוח מדידה מ־Google לטווח שנבחר.",
  };
  const activationPage = new URL("https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com");
  if (report.state === "api-disabled" && report.projectNumber)
    activationPage.searchParams.set("project", report.projectNumber);
  const count = (n: number) => n > 0 && n < 5 ? "פחות מ־5" : n.toLocaleString("he-IL");
  return <section className="growth-panel" aria-labelledby="ga4-heading">
    <h2 id="ga4-heading">Google Analytics 4</h2>
    <p>הגרף של כיתה א׳ מציג צפיות בדפים ציבוריים לאחר הסכמה, לפי ימי UTC. מזהה המבקר המקומי מתחלף מדי יום. Google מחשבת משתמשים פעילים לכל התקופה לפי כללי הנכס ואזור הזמן שלו.</p>
    {report.state === "ok" ? <>
      <p><b>משתמשים פעילים</b> {count(report.activeUsers)} · <b>צפיות</b> {count(report.views)}</p>
      <p><time>{first}</time> – <time>{last}</time> {report.timeZone && <>· {report.timeZone}</>}</p>
    </> : <>
      <p role="status">{messages[report.state]}</p>
      {report.state === "api-disabled" && <p>
        <a href={activationPage.href} referrerPolicy="no-referrer">פתיחת דף ההפעלה של Analytics Data API ב־Google Cloud</a>
      </p>}
    </>}
  </section>;
}
