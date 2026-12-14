import { reportSchedule, alertNames, alertSummary } from "@/lib/growth/closed-reports";
import { ReportHistory } from "./ReportHistory";
import { NewsWindow } from "./NewsWindow";
import { NewsHolds } from "./NewsHolds";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { maps } from "@/lib/editorial/feeds";
import { bingMetrics, bingTrafficSummary } from "@/lib/growth/bing";
import type {growthPeriod} from "@/lib/growth/period";
import {defaultGrowthThresholds} from "../../../../../scripts/editorial/growth-alerts";
import {decideGap,setAlertThreshold} from "./decisions";
type Gap={band:string;subject:string;level:string;count:number};
const channels:Record<string,string>={"paid":"קמפיין ממומן","organic-search":"חיפוש אורגני","direct-unattributed":"ישיר או ללא שיוך","ai-referral":"הפניה משירות AI","social":"רשת חברתית","referral":"אתר מפנה"};
function List({items}:{items:[string,number][]}){
  return items.length?<ul className="growth-bars">{items.map(([s,n])=><li key={s}><div><span>{channels[s]??s}</span><b>{n.toLocaleString("he-IL")}</b></div></li>)}</ul>:<p className="growth-muted">אין מדידות זמינות בטווח הנבחר.</p>;
}
function Box({id,title,children}:{id?:string;title:string;children:React.ReactNode}){return <section id={id} className="growth-panel"><h2>{title}</h2>{children}</section>}
export async function Insights({period,live,gaps}:{period:ReturnType<typeof growthPeriod>;live:{name:string;count:number}[];gaps:Gap[]}){
  const schedule = reportSchedule(new Date());
  const where={day:{gte:period.first,lte:period.last}};
  const [signals,leadingAi,news,states,reports,decisions,bing,alerts]=await Promise.all([
    prisma.growthSignal.groupBy({by:["kind","bucket"],where:{...where,kind:{not:"navigation"}},_sum:{count:true}}),
    prisma.growthSignal.groupBy({by:["path"],where:{...where,kind:"entry",bucket:"ai-referral"},_sum:{count:true},orderBy:{_sum:{count:"desc"}},take:10}),
    prisma.newsSource.groupBy({by:["state"],_count:true}),
    prisma.editorialOpportunity.groupBy({by:["cluster","state"],where:{state:{in:["RUNNING","REVISE","RETRY","HOLD"]}},_count:true,orderBy:{_count:{key:"desc"}},take:20}),
    prisma.growthReport.findMany({where:{key:{in:schedule.flatMap(s => s.windows.map(w => w.key))}}}),
    prisma.editorialOpportunity.findMany({where:{cluster:"growth-decisions"},orderBy:{assessedAt:"desc"},take:30}),
    bingMetrics(),
    prisma.growthSignal.groupBy({by:["path"],where:{...where,kind:"preview-error"},_sum:{count:true},orderBy:{_sum:{count:"desc"}},take:10})
  ]);
  const [rules,activeAlerts]=await Promise.all([
    prisma.editorialOpportunity.findMany({where:{cluster:"growth-alert-settings"}}),
    prisma.editorialOpportunity.findMany({where:{cluster:"growth-alerts",state:"OPEN"},orderBy:{assessedAt:"desc"},take:20})
  ]);
  const tally=(kind:string):[string,number][]=>signals.filter(s=>s.kind===kind).map(s=>[s.bucket,s._sum.count??0] as [string,number]).sort((a,b)=>b[1]-a[1]);
  const traffic = bing.status === "configured" && bing.traffic.status === "available"
    ? bingTrafficSummary(bing.traffic.rows, period.first, period.last) : null;
  const indexEvidence=bing.status==="configured" ? bing.crawl.rows.filter(r=>r.Date<=period.last).sort((a,b)=>b.Date.localeCompare(a.Date))[0] : undefined;
  return <div className="growth-grid">
    <Box id="live" title="איפה מבקרים עכשיו"><List items={live.map(r=>[r.name,r.count])}/><small>פעילות בחמש הדקות האחרונות בדפים ציבוריים.</small></Box>
    <Box title="כניסות לפי ערוץ וקמפיין"><List items={tally("entry")}/><h3>קמפיינים מזוהים</h3><List items={tally("campaign")}/><small>החל מהפעלת המדידה ובהסכמה. שמות קמפיינים נשמרים רק מרשימה מאושרת.</small></Box>
    <Box title="מערכות הפעלה ודפדפנים"><List items={tally("os")}/><h3>דפדפנים</h3><List items={tally("browser")}/></Box>
    <Box title="שימוש בתצוגות ובאפליקציה"><List items={signals.filter(s=>["installed","preview-open","preview-error","engaged-seconds"].includes(s.kind)).map(s=>[({"installed":"אירועי התקנה מאושרים בדפדפן","preview-open":"פתיחות הגדלה","preview-error":"שגיאות טעינת תמונה","engaged-seconds":"שניות שבהן דפים היו גלויים"} as Record<string,string>)[s.kind],s._sum.count??0])}/></Box>
    <Box id="bing" title="ביצועי Bing">
      {bing.status === "unconfigured" ? <p>נדרש BING_WEBMASTER_API_KEY של משתמש מורשה לנכס https://kitaalef.com/.</p> : <>
        <p>נתונים מ־Bing Webmaster Tools לנכס kitaalef.com. בדיקה אחרונה {bing.at.slice(0,16)} UTC.</p>
        <h3>תנועה מתוצאות החיפוש</h3>
        {!traffic ? <p>דוח תנועת החיפוש של Bing אינו זמין.</p> : <>
          <div id="bing-traffic-coverage">
            <p>תאריכים עם קליקים וחשיפות מדווחים · <strong>{traffic.paired} מתוך {period.days}</strong></p>
            {traffic.totals ? <>
              <p>קליקים · <strong>{traffic.totals.clicks.toLocaleString("he-IL")}</strong>
                {" · "}חשיפות · <strong>{traffic.totals.impressions.toLocaleString("he-IL")}</strong></p>
              <p>שיעור הקלקה · {traffic.totals.ctr === null ? "אין חשיפות לחישוב" :
                <strong><bdi dir="ltr">{traffic.totals.ctr.toLocaleString("en-US", { style: "percent", maximumSignificantDigits: 4 })}</bdi></strong>}</p>
              <p className="growth-muted">החישוב מחלק את סך הקליקים בסך החשיפות רק בתאריכים שבהם התקבלו שני המדדים.</p>
            </> : <p>אין מספיק נתונים תקינים לחישוב שיעור ההקלקה.</p>}
            {traffic.incomplete > 0 && <p>תאריכים עם מדדים חלקיים מחוץ לסיכום · {traffic.incomplete}</p>}
            {traffic.conflicts > 0 && <p role="status">תאריכים שהושמטו עקב דיווחים סותרים · {traffic.conflicts}</p>}
          </div>
          <List items={traffic.observations.flatMap(row => {
            const metrics: [string, number][] = [];
            if (row.Clicks !== undefined) metrics.push([row.Date + " · קליקים", row.Clicks]);
            if (row.Impressions !== undefined) metrics.push([row.Date + " · חשיפות", row.Impressions]);
            return metrics;
          })} />
        </>}
        <h3>סריקה ואינדוקס</h3>
        {bing.crawl.status === "unavailable" ? <p>דוח הסריקה של Bing אינו זמין.</p> :
          indexEvidence ? <p>{indexEvidence.Date < period.first && <strong>המדידה האחרונה קדמה לטווח הנבחר. </strong>}מדד InIndex של Bing בתאריך {indexEvidence.Date}: {indexEvidence.InIndex ?? "לא נמסר"}. שגיאות סריקה: {indexEvidence.CrawlErrors ?? "לא נמסר"}.</p> :
          <p>אין מדידת סריקה עד סוף התקופה שנבחרה.</p>}
      </>}
    </Box>
    <Box id="ai-discovery" title="הפניות מחיפוש AI"><List items={leadingAi.map(r=>[r.path,r._sum.count??0])}/><p className="growth-muted">נספרת כניסה עם מקור מפנה מזוהה. מידע על הופעה בתשובה של מנוע חיפוש דורש עדות נפרדת.</p></Box>
    <Box id="research" title="מחקר אתרי חינוך בישראל"><p><a href="https://school.kotar.cet.ac.il/KotarApp/Index/Alphabetical.aspx">כותר ספרי לימוד</a> מאפשר לעבור בין כותרים, נושאים והוצאות. עבור KitaAlef כדאי לבדוק אם מורים מצליחים לעבור ממטרת שיעור לדף תרגול מתאים בחיפוש אחד.</p><p><a href="https://itu.cet.ac.il/אירועים-ורגשות/">בין הצלצולים</a> משלב בכרטיס פעילות שכבת גיל והנחיות למנחה. הזדמנות לבדיקה אצלנו היא קישור מפעילות שיתופית להתאמה למשפחה.</p><small>תצפיות בדפים ציבוריים, 4 בדצמבר 2026. אין מדידת תנועה או נתח שוק של האתרים.</small></Box>
    <Box id="health" title="בריאות מפות האתר"><Link prefetch={false} href="/sitemap.xml">פתיחת האינדקס הראשי</Link><ul>{maps.map(m=><li key={m}><a href={"/sitemaps/"+m+".xml"}>{m}</a></li>)}</ul><Link prefetch={false} href="/admin/analytics/search">סטטוס המפות וקריאה אחרונה לפי Google</Link></Box>
    <Box id="automation" title="המערכת האוטונומית"><h3>מצב תורי העריכה</h3><List items={states.map(r=>[r.cluster+" · "+r.state,r._count])}/><NewsWindow/><NewsHolds/><h3>בריאות מקורות החדשות</h3><List items={news.map(r=>[r.state,r._count])}/><Link prefetch={false} href="/admin/growth/operations">נתוני תפעול מלאים ב־JSON</Link> · <Link prefetch={false} href="/admin/growth#ai-provider">מצב ספק ה-AI ←</Link></Box>
    <Box title="דוחות יומיים ושבועיים"><ReportHistory schedule={schedule} reports={reports}/></Box>
    <Box id="tasks" title="החלטות עריכה והתראות"><p>סדר העדיפויות משפיע על בחירת עבודת העריכה הבאה. כל דף עדיין עובר בדיקת התאמת גיל, מקור ופתרונות.</p>{gaps.slice(0,4).map(g=><form className="growth-task" key={g.band+g.subject+g.level} action={decideGap}><p><strong>{g.band} · {g.subject} · {g.level}</strong> · קיימים {g.count} מתוך 10.</p>{Object.entries({band:g.band,subject:g.subject,level:g.level}).map(([k,v])=><input key={k} type="hidden" name={k} value={v}/>)}<button name="state" value="APPROVED">אישור</button> <button name="state" value="PRIORITY">עדיפות גבוהה</button> <button name="state" value="REJECTED">דחייה</button></form>)}{decisions.length>0&&<ul>{decisions.map(d=><li key={d.key}>{d.query} · {d.state}</li>)}</ul>}<h3>עמודים עם שגיאות תצוגה</h3><List items={alerts.map(r=>[r.path,r._sum.count??0])}/></Box>
    <Box title="ספי התראה">{Object.entries(defaultGrowthThresholds).map(([rule,defaultValue])=>{const config=rules.find(r=>r.query===rule);return <form className="growth-period" key={rule} action={setAlertThreshold}><input type="hidden" name="rule" value={rule}/><label>{alertNames[rule as keyof typeof alertNames]}<input required name="threshold" type="number" min="1" step="any" defaultValue={config?.reason??defaultValue}/></label><label><input name="enabled" type="checkbox" defaultChecked={config?.state!=="DISABLED"}/>פעילה</label><button>שמירת סף</button></form>})}<h3>עד 20 התראות פתוחות אחרונות</h3>
      <div id="recorded-alerts">
        {activeAlerts.length ? <ul>{activeAlerts.map(r => {
          const info = alertSummary(r.query, r.reason);
          if (!info) return <li key={r.key}>נרשמה התראה ללא פרטי מדידה תקינים.</li>;
          return <li key={r.key}>
            <strong>{info.name}</strong>
            <p>סף בעת הבדיקה {info.threshold}{info.observed !== null && <> · נמדד {info.observed}</>}</p>
            {info.period !== "current" && <p>יום המדידה <bdi>{info.period}</bdi></p>}
            <p>נבדק <bdi dir="ltr">{info.measured} UTC</bdi></p>
          </li>;
        })}</ul> : <p>אין התראות פתוחות ברשומות. לא ניתן להסיק מכך שהבדיקה האחרונה הצליחה.</p>}
      </div>
    </Box>
  </div>;
}
