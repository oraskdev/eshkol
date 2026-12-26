import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { Theme } from "./Theme";
import { AccessButton } from "./AccessButton";
import "./growth.css";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false},title:"מרכז הצמיחה הארצי"};
export const viewport={themeColor:"#132943"};
export default async function GrowthLayout({children}:{children:React.ReactNode}){
  const auth=await requireZone("admin"); if(!auth.isSuperAdmin)notFound();
  return <div dir="rtl" className="growth-workspace"><a className="growth-skip" href="#growth-main">דילוג לדוח</a>
    <aside className="growth-sidebar"><img src="/icons/lockup-light.webp" width="148" height="43" alt="KitaAlef"/>
    <nav aria-label="ניהול ארצי">{Object.entries({
      "סקירת הנהלה":"#overview","תנועה בזמן אמת":"#live","מגמות תנועה":"#trends","מקורות כניסה":"#acquisition","Google SEO":"/admin/analytics/search","Bing SEO":"#bing","חיפוש בבינה מלאכותית":"#ai-discovery","התנהגות באתר":"#behavior","משפך הרשמה":"#growth-funnel","חשבונות ונרשמים":"/admin/growth/accounts","מה הורד ועל ידי מי":"/admin/growth/downloads","מורים פרטיים":"/admin/growth/tutors","ביצועי תוכן":"#content","דפי עבודה":"#worksheets","כיסוי לימודי":"#growth-coverage","מערכת החדשות":"#news","מחקר מתחרים":"#research","הזדמנויות צמיחה":"#opportunities","בריאות האתר":"#health","עלויות":"#cost","ניהול אוטומציה":"#automation","דוחות וייצוא":"#reports","התראות ומשימות":"#tasks"
    }).map(([name,url])=><Link prefetch={false} key={url} href={url.startsWith("#")?"/admin/growth"+url:url}>{name}</Link>)}</nav>
    <Theme/><AccessButton/><Link prefetch={false} href="/admin?view=classroom">ניהול הכיתה הפרטית</Link></aside>
    <main id="growth-main" className="growth-main">{children}</main></div>;
}
