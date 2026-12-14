import type { ReportFailure } from "@/lib/gsc/report-failure";

type Failure = ReportFailure | { state: "property" };

export function GoogleFailure({ product, failure }: { product: "ga4" | "search"; failure: Failure }) {
  const ga = product === "ga4";
  const api = ga ? "Analytics Data API" : "Search Console API";
  const service = ga ? "analyticsdata.googleapis.com" : "searchconsole.googleapis.com";
  const url = new URL("https://console.cloud.google.com/apis/library/" + service);
  const project = failure.state === "api-disabled" ? failure.projectNumber : undefined;
  if (project) url.searchParams.set("project", project);
  const messages = {
    property: "יש להגדיר את מספר הנכס GA4_PROPERTY_ID.",
    credentials: "בדקו את פרטי חשבון השירות ואת תקינות האימות מול Google.",
    "api-disabled": `לפי Google, השירות ${api} לא פעיל בפרויקט שממנו יצאה הבקשה.`,
    permission: ga ? "בדקו שלחשבון השירות יש הרשאת צפייה בנכס GA4 שנבחר." :
      "בדקו שלחשבון השירות יש גישה לנכס הנבחר ב־Search Console.",
    quota: "Google הגבילה את קצב הבקשות או את המכסה. המתינו לחידוש המכסה לפני בדיקה חוזרת.",
    unavailable: "לא התקבל דוח תקין מ־Google לטווח שנבחר.",
  };
  return <>
    <p role="status">{messages[failure.state]} אין להסיק מכך שהתנועה הייתה אפס.</p>
    {failure.state === "api-disabled" && <p>
      {project && <>מספר הפרויקט ב־Google Cloud הוא <bdi dir="ltr">{project}</bdi>. </>}
      <a href={url.href} referrerPolicy="no-referrer">בדיקת ההפעלה של {api}</a>
    </p>}
    {["credentials", "permission", "api-disabled"].includes(failure.state) &&
      <a href="#google-reporting-access">בדיקת חשבון השירות והרשאות הנכס</a>}
  </>;
}
