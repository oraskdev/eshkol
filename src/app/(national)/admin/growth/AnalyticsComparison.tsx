import { unstable_cache } from "next/cache";
import { ga4EndDay, readGa4Report } from "@/lib/growth/ga4";

const ga4Report = unstable_cache(async (first: string, last: string) => {
  const report = await readGa4Report(first, last);
  return { report, checkedAt: new Date().toISOString() };
}, ["national-ga4-report-v3"], { revalidate: 300 });

export async function AnalyticsComparison({ first, last }: { first: string; last: string }) {
  const { report, checkedAt } = await ga4Report(first, last);
  const endDay = report.state === "ok" ? ga4EndDay(last, checkedAt, report.timeZone) : "unknown";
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
    <p>טווח הדוח <bdi dir="ltr">{first} – {last}</bdi>
      {report.state === "ok" && report.timeZone && <> · <bdi>{report.timeZone}</bdi></>}
    </p>
    <p>בדיקת החיבור והדוח <time dir="ltr" dateTime={checkedAt}>{checkedAt.slice(0, 16).replace("T", " ")} UTC</time></p>
    {report.state === "ok" ? <>
      <p><b>משתמשים פעילים</b> {count(report.activeUsers)} · <b>צפיות</b> {count(report.views)}</p>
      {endDay === "partial" && <p>בעת הבדיקה היום האחרון עדיין נמשך לפי שעון הנכס. להשוואת ימים מלאים בחרו טווח שמסתיים אתמול או קודם.</p>}
      {endDay === "future" && <p>תאריך הסיום עוד לא התחיל לפי שעון הנכס. הדוח אינו מכסה את כל הטווח.</p>}
      {endDay === "unknown" && <p>לא ניתן לוודא את גבולות היום לפי אזור הזמן של הנכס.</p>}
      {report.thresholded && <p>Google מחילה סף פרטיות על הדוח. ייתכן שחלק מהנתונים הושמטו.</p>}
      {report.sampled && <p>לפי Google הדוח מבוסס על מדגם של האירועים.</p>}
      <p>שעת הבדיקה מציינת מתי התקבלה התשובה. עיבוד הנתונים ב־Google עשוי להימשך גם אחרי סיום היום.</p>
    </> : <>
      <p role="status">{messages[report.state]} אין נתוני GA4 להשוואה, ואין להסיק מכך שהיו אפס ביקורים.</p>
      {report.state === "api-disabled" && <p>
        <a href={activationPage.href} referrerPolicy="no-referrer">פתיחת דף ההפעלה של Analytics Data API ב־Google Cloud</a>
      </p>}
    </>}
  </section>;
}
