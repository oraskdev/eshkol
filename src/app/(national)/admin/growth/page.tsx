import { GoogleOverview } from "./GoogleOverview";
import { IndexingTrend } from "./IndexingTrend";
import { calendarReview } from "@/lib/growth/calendar-review";
import { calendars } from "@/lib/learning/calendar-collections";
import { israelDate, toDateInput } from "@/lib/dates";
import { GrowthAssistant } from "./Assistant";
import { Insights } from "./Insights";
import { AnalyticsComparison } from "./AnalyticsComparison";
import { ProviderStatus } from "./ProviderStatus";
import { StorageStatus } from "./StorageStatus";
import { cachedStorageUsage } from "@/lib/storage-usage";
import { TrafficTrend } from "./TrafficTrend";
import { growthPeriod, type GrowthSelection } from "@/lib/growth/period";
import Link from "next/link";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { nationalTraffic, nationalPresence } from "@/lib/growth/national-traffic";
import { allResources, labels, type Action } from "@/lib/learning/catalog";
import { hebrewCoverage } from "@/lib/growth/hebrew-coverage";
import { GradeSubmissions } from "./GradeSubmissions";
import { HebrewCoverage } from "./HebrewCoverage";
import { EnglishPractice } from "./EnglishPractice";
import { WorkedExamples } from "./WorkedExamples";
import { workedExamples } from "@/lib/growth/worked-examples";
import { englishPractice } from "@/lib/growth/english-practice";
import { allWorksheets, worksheets } from "@/lib/learning/worksheet-catalog";
import { worksheetEntries, worksheetSourcesForBand, matchWorksheet, worksheetOptions } from "@/lib/learning/worksheet-filters";
import { grades } from "@/lib/learning/search";
import { LiveRefresh } from "@/app/admin/visitors/LiveRefresh";
import { gscConfigured as isGscConfigured } from "@/lib/gsc/config";
import "./growth.css";

export const dynamic = "force-dynamic";
export const metadata = {title: "מרכז הצמיחה | KitaAlef", robots: {index: false, follow: false}};
const fmt = (n: number) => n.toLocaleString("he-IL");
const rate = (a: number, b: number) => b ? (100 * a / b).toFixed(1) + "%" : "—";
const actionLabel = (kind: string) => labels[kind as Action] ?? kind;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const sectionLabel: Record<string, string> = {
  "/": "דף הבית", learn: "למידה", worksheets: "דפי עבודה", coloring: "דפי צביעה",
  magazine: "מגזין", news: "חדשות", games: "משחקים", tools: "כלים",
  calculators: "מחשבונים", kindergarten: "גננות", teachers: "מורים",
  parents: "הורים", students: "סטודנטים", calendars: "לוחות חופשות",
  studio: "סטודיו", bagrut: "בגרויות", psychometric: "פסיכומטרי",
};
const groupName = (path: string) => sectionLabel[path === "/" ? "/" : path.split("/")[1]] ?? "אחר";
function Metric({label, value, hint, href, cta}: {label: string; value: React.ReactNode; hint: string; href?: string; cta?: string}) {
  // A drill-down card is one real link (keyboard + screen reader), never a decorative click target.
  if(href) return <Link prefetch={false} className="growth-metric growth-metric-link" href={href}><span>{label}</span><strong>{value}</strong><small>{hint}</small><em>{cta ?? "לפירוט ←"}</em></Link>;
  return <div className="growth-metric"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>;
}
function Panel({title,id,children}: {title:string; id?:string; children:React.ReactNode}) {
  return <section id={id} className="growth-panel"><h2>{title}</h2>{children}</section>;
}
function CalendarInventory() {
  const today = toDateInput(israelDate());
  const {active, upcoming, past} = calendarReview(calendars, today);
  return <Panel id="growth-calendar-inventory" title="מועדים בלוחות שפורסמו">
    <p>מצב {fmt(calendars.length)} הלוחות ביום <time dateTime={today}>{today}</time> לפי שעון ישראל. כל לוח נספר פעם אחת.</p>
    <div className="growth-mini-metrics">
      <Metric label="פעילים היום" value={fmt(active)} hint="לפחות תקופה אחת חלה היום"/>
      <Metric label="מתחילים בהמשך" value={fmt(upcoming)} hint="מועד עתידי רשום ואין תקופה פעילה היום"/>
      <Metric label="ללא מועד פעיל או עתידי" value={fmt(past.length)} hint="כדאי לבדוק אם המוסד פרסם מועדים חדשים"/>
    </div>
    {past.length > 0 && <details id="calendar-review">
      <summary>לוחות לבדיקת המשך ({fmt(past.length)})</summary>
      <p>לפי סוף התקופה האחרונה שברשימה, מהחדש לישן. ייתכן שהמוסד כבר פרסם עדכון במקור הרשמי.</p>
      <ol>{past.map(({calendar, end}) => <li key={calendar.slug}>
        <Link prefetch={false} href={"/calendars/" + calendar.slug}>{calendar.title}</Link>
        {" · "}{end ? <time dateTime={end}>{end}</time> : "ללא תאריך"}
        {" · "}<a href={calendar.source} aria-label={"מקור רשמי · " + calendar.title}>מקור רשמי</a>
      </li>)}</ol>
    </details>}
    <Link href={"/calendars?on=" + today + "#calendar-directory"}>הלוחות הפעילים היום באתר</Link>
  </Panel>;
}
function Empty(){return <p className="growth-muted">אין עדיין נתונים נמדדים בטווח שנבחר.</p>}
function Rows({rows}: {rows: {name:string; count:number}[]}) {
  if(!rows.length) return <Empty/>;
  const max=Math.max(1,...rows.map(r=>r.count));
  return <ul className="growth-bars">{rows.map(r=><li key={r.name}><div><span dir="auto">{r.name}</span><b>{fmt(r.count)}</b></div><div className="growth-bar"><i style={{width:100*r.count/max+"%"}}/></div></li>)}</ul>;
}
function coverage() {
  const hebrew = hebrewCoverage(worksheets);
  const lessons=allResources(), entries=worksheetEntries(undefined,lessons);
  const options=worksheetOptions(entries);
  const cohorts=[...new Set([...grades,...options.bands.filter(b=>b.startsWith("גן ")||b==="אקדמיה")])];
  const counts=new Map<string, Set<string>>();
  const eligible=cohorts.map(band=>({band,subjects:[...worksheetSourcesForBand(entries,lessons,band).keys()]}));
  const key=(band:string, subject:string, level:string)=>JSON.stringify([band,subject,level]);
  for(const row of entries) for(const {band,subjects} of eligible){
    if(!matchWorksheet(row,{band})) continue;
    for(const subject of row.subjects) if(subjects.includes(subject)) for(const level of row.levels){
      hebrew.record(row,band,subject,level);
      const k=key(band,subject,level);
      if(!counts.has(k)) counts.set(k,new Set());
      counts.get(k)!.add(row.slug);
    }
  }
  const cells=eligible.flatMap(({band,subjects})=>subjects.flatMap(subject=>options.levels.map(level=>({band,subject,level,count:counts.get(key(band,subject,level))?.size??0}))));
  const rows=eligible.map(({band})=>{const all=cells.filter(c=>c.band===band);return {band,total:all.length,passed:all.filter(c=>c.count>=10).length};});
  const core=/^(חשבון|מתמטיקה|עברית|אנגלית|מדעים|מוכנות לקריאה|מוטוריקה עדינה)$/u;
  const missing=cells.filter(c=>c.count<10).sort((a,b)=>Number(core.test(b.subject))-Number(core.test(a.subject))||a.count-b.count||a.band.localeCompare(b.band,"he")).slice(0,12);
  return {hebrew:hebrew.summarize(cells),total:cells.length,passed:cells.filter(c=>c.count>=10).length,rows,missing};
}

export default async function GrowthPage({searchParams}:{searchParams:Promise<GrowthSelection>}) {
  const auth=await requireZone("admin");
  if(!auth.isSuperAdmin) return <p>מרכז הצמיחה זמין למנהל הראשי בלבד.</p>;
  const now=new Date();
  const period=growthPeriod(await searchParams,now);
  const {days,since,until,prior,priorUntil}=period;
  const monthStart=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1));
  const [traffic, totalAccounts, newAccounts, previousAccounts, verified, personas, activity, funnel, topSheets, news, radar, spend, reserve, published] = await Promise.all([
    nationalTraffic(period),
    prisma.learningAccount.count(),
    prisma.learningAccount.count({where:{createdAt:{gte:since,lt:until}}}),
    prisma.learningAccount.count({where:{createdAt:{gte:prior,lt:priorUntil}}}),
    prisma.learningAccount.count({where:{verifiedAt:{not:null}}}),
    prisma.learningAccount.groupBy({by:["persona"],where:{createdAt:{gte:since,lt:until}},_count:{_all:true}}),
    prisma.learningEvent.groupBy({by:["kind"],where:{at:{gte:since,lt:until}},_count:{_all:true}}),
    prisma.learningConversion.groupBy({by:["action","stage"],where:{day:{gte:dayKey(since),lte:period.last}},_sum:{count:true}}),
    prisma.learningEvent.groupBy({by:["slug"],where:{at:{gte:since,lt:until},slug:{startsWith:"ws-"},kind:{in:["download","print","share","save"]}},_count:{slug:true},orderBy:{_count:{slug:"desc"}},take:20}),
    prisma.publication.count({where:{channel:"news",status:"PUBLISHED",publishedAt:{gte:since,lt:until,lte:now}}}),
    prisma.radarRun.findFirst({where:{finishedAt:{not:null}},orderBy:{finishedAt:"desc"},select:{finishedAt:true,checked:true,published:true}}),
    prisma.editorialCharge.aggregate({where:{createdAt:{gte:monthStart}},_sum:{billedMicros:true}}),
    prisma.editorialCharge.aggregate({where:{createdAt:{gte:monthStart},billedMicros:null},_sum:{reservedMicros:true}}),
    prisma.publication.groupBy({by:["channel"],where:{status:"PUBLISHED",publishedAt:{lte:now}},_count:{_all:true},_max:{publishedAt:true}})
  ]);
  const lessons=allResources(), sheets=allWorksheets(), cov=coverage();
  const sheetBySlug=new Map(sheets.map(s=>["ws-"+s.slug,s]));
  const events=Object.fromEntries(activity.map(a=>[a.kind,a._count._all]));
  const stages=new Map<string,{prompt:number;registered:number;login:number}>();
  for(const r of funnel){
    const v=stages.get(r.action)??{prompt:0,registered:0,login:0};
    if(r.stage==="prompt"||r.stage==="registered"||r.stage==="login")v[r.stage]+=r._sum.count??0;
    stages.set(r.action,v);
  }
  const sortedFunnel=[...stages].sort((a,b)=>b[1].prompt-a[1].prompt);
  const prompts=sortedFunnel.reduce((a,[,v])=>a+v.prompt,0), registered=sortedFunnel.reduce((a,[,v])=>a+v.registered,0);
  const [previousTraffic, presence] = await Promise.all([
    nationalTraffic({since: prior, until: priorUntil}, true), nationalPresence(now),
  ]);
  const guides=published.find(r=>r.channel==="magazine")?._count._all??0;
  const publicNews=published.find(r=>r.channel==="news");
  const newsTotal=publicNews?._count._all??0;
  const latestNews=publicNews?._max.publishedAt;
  const hoursSinceNews=latestNews ? Math.floor((+now - +latestNews)/3_600_000) : null;
  const gscConfigured=isGscConfigured();
  const recommendations: {title:string; why:string; href:string}[]=[];
  const popular=topSheets.find(r=>sheetBySlug.has(r.slug));
  if(popular){
    const w=sheetBySlug.get(popular.slug)!;
    recommendations.push({title:"להרחיב תוכן שמקבל שימוש",why:w.title+" · "+fmt(popular._count.slug)+" פעולות נמדדות בטווח. בדקו נושאים קרובים ורמות חסרות.",href:"/worksheets/"+w.slug});
  }
  const friction=sortedFunnel.find(([,v])=>v.prompt>=10 && v.registered/v.prompt<0.2);
  if(friction) recommendations.push({title:"לבדוק את מסלול ההרשמה",why:actionLabel(friction[0])+" · "+fmt(friction[1].prompt)+" פתיחות ו-"+fmt(friction[1].registered)+" הרשמות. יחס אירועים נמוך מ-20%; יש לבדוק את החוויה ולא להסיק סיבה אוטומטית.",href:"#growth-funnel"});
  const gap=cov.missing[0];
  if(gap) recommendations.push({title:"להשלים פער במקצוע ליבה או בנושא ממופה",why:gap.band+" · "+gap.subject+" · "+gap.level+" · חסרים "+(10-gap.count)+" דפים ליעד. עדיפות תוכן ראשונית, לא נתוני ביקוש.",href:"#growth-coverage"});
  const circuit=await prisma.providerCircuit.findUnique({where:{provider:"openai"}});
  if(circuit?.state==="open"&&circuit.category==="quota") recommendations.unshift({title:"כותב החדשות האוטומטי מושהה — נגמר האשראי",why:"יש לטעון אשראי בחשבון OpenAI או בחשבון xAI, ומספיק אחד מהם לחדשות. הכתיבה תתחדש מעצמה. האתר ממשיך לפעול.",href:"#ai-provider"});
  const disk=await cachedStorageUsage();
  if(disk.total&&disk.used/disk.total>=0.85) recommendations.unshift({title:"דיסק האחסון כמעט מלא",why:"בשימוש "+Math.round(100*disk.used/disk.total)+"% מהדיסק הקבוע. כשהוא מתמלא, איורים חדשים וקבצים שמועלים נכשלים. כדאי לבדוק את המרווח שנותר מעל סף האיורים ואת התיקיות הגדולות.",href:"#storage"});
  if(!gscConfigured) recommendations.push({title:"לחבר נתוני חיפוש אמיתיים",why:"אין תצורת Search Console. אי אפשר לדרג הזדמנויות לפי חשיפות ומיקומים אמיתיים עד לחיבור.",href:"/admin/analytics/search"});
  else recommendations.push({title:"לבדוק הזדמנויות אורגניות",why:"פתחו את דוח Google כדי לבדוק ביטויים ועמודים עם חשיפות ומיקום ממוצע 4–20.",href:"/admin/analytics/search"});
  if(hoursSinceNews===null || hoursSinceNews>=24) recommendations.push({
    title:hoursSinceNews===null ? "אין ידיעות שפורסמו" : "לא פורסמו חדשות ביממה האחרונה",
    why:"סריקה יכולה להסתיים בלי פרסום. בדקו אם נמצאו ידיעות חדשות ואם הן ממתינות לאימות המקור או לביקורת.",
    href:"/admin/learning"
  });
  if(!radar?.finishedAt || +now - +radar.finishedAt>60*60*1000) recommendations.push({title:"לבדוק את מנוע החדשות",why:"לא זוהתה סריקה שהסתיימה בשעה האחרונה. בדקו זמינות ותור עבודה.",href:"/admin/learning"});
  return <div className="growth" dir="rtl">
    <header id="overview" className="growth-header">
      <div><span className="growth-kicker">KitaAlef · ניהול ארצי</span><h1>מרכז הצמיחה</h1><p>תנועה, שימוש, הרשמות, תוכן והחלטות — במקום אחד.</p></div>
      <nav className="growth-ranges" aria-label="טווח הדוח">{["1","yesterday","7","28","30","90","365"].map(d=><Link prefetch={false} href={"/admin/growth?d="+d} aria-current={period.label===d?"page":undefined} key={d}>{d==="1"?"היום":d==="yesterday"?"אתמול":d==="365"?"שנה":d+" ימים"}</Link>)}</nav>
    </header>
    <form className="growth-period" action="/admin/growth"><label>מתאריך<input type="date" required name="from" defaultValue={period.first}/></label><label>עד תאריך<input type="date" required name="to" defaultValue={period.last}/></label><button>הצגת הטווח</button><small>ימי הדוח לפי UTC · נתוני צפייה גולמיים נשמרים עד 180 יום</small></form>{period.invalid && <p role="alert">בחרו טווח תקין של עד שנה שמסתיים היום או לפניו. מוצגים שבעת הימים האחרונים.</p>}<div id="reports" className="growth-utility"><a className="growth-export" href={"/admin/growth/export?"+period.query}>ייצוא CSV</a><LiveRefresh defaultAuto={false} intervalMs={60000} updated={new Intl.DateTimeFormat("he-IL",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(now)}/></div>
    <GoogleOverview first={period.first} last={period.last} />
    <h2 id="local-measurement">מדידה מקומית בהסכמה · UTC</h2>
    <p className="growth-muted" id="traffic-coverage">סיכומי הצפיות והמבקרים, הפירוט לפי מקור ועמוד וקובץ הייצוא כוללים רק ימים עם חמישה מבקרים לפחות. קבוצות קטנות מוסתרות. מקף מציין נתון חסר או מוסתר.</p>
    <div className="growth-metrics">
      <Metric label="פעילים במדידה המקומית" value={presence.live === null ? "—" : fmt(presence.live)} hint="אותות פעילות בהסכמה, 5 דקות"/>
      <Metric label="צפיות מקומיות בהסכמה" value={traffic.views === null ? "—" : fmt(traffic.views)} hint={previousTraffic.views === null ? "אין נתון זמין בטווח הקודם" : fmt(previousTraffic.views)+" צפיות בטווח ההשוואה הקודם"}/>
      <Metric label="סכום מבקרים יומיים מקומי" value={traffic.uniques === null ? "—" : fmt(traffic.uniques)} hint="אומדן; אינו מספר אנשים ייחודיים לכל התקופה"/>
      <Metric label="נרשמים חדשים" value={fmt(newAccounts)} hint={fmt(previousAccounts)+" בטווח הקודם באותו אורך"} href={"/admin/growth/accounts?scope=period&"+period.query} cta="לצפייה בנרשמים ←"/>
      <Metric label="מי מצטרף ומאיפה" value={fmt(newAccounts)} hint="ערוץ, קמפיין, דף נחיתה, מכשיר ושפה של הנרשמים" href={"/admin/growth/joiners?"+period.query} cta="לניתוח המצטרפים ←"/>
      <Metric label="חשבונות למידה" value={fmt(totalAccounts)} hint={fmt(verified)+" עם אימייל מאומת"} href="/admin/growth/accounts" cta="לכל החשבונות ←"/>
      <Metric label="אירועי הורדה" value={fmt(events.download??0)} hint="בקשות שנרשמו, לא הוכחת שמירה למכשיר" href={"/admin/growth/downloads?"+period.query} cta="מה הורד ועל ידי מי ←"/>
      <Metric label="אירועי שיתוף" value={fmt(events.share??0)} hint="פעולת שיתוף באתר, לא אישור מסירה"/>
      <Metric label="הרשמות מתוך בקשת התחברות" value={rate(registered,prompts)} hint="יחס ספירות; אינו משפך משתמשים ייחודיים"/>
    </div>
    <Panel id="opportunities" title="מה כדאי לעשות עכשיו">
      <div className="growth-recommendations">{recommendations.map(r=><Link prefetch={false} key={r.title} href={r.href}><strong>{r.title}</strong><span>{r.why}</span><small>לבדיקה ←</small></Link>)}</div>
      <p className="growth-muted">המלצות מבוססות כללים ונתונים זמינים. הן אינן מבטיחות תנועה או דירוג, ואין שינוי אוטומטי בתוכן מכאן.</p>
    </Panel>
    <Panel id="trends" title="צפיות יומיות לפי המדידה המקומית">
      <TrafficTrend period={period} counts={traffic.byDay} />
      <Link prefetch={false} href="/admin/visitors">לתנועה בזמן אמת, מקורות, מכשירים ומדינות ←</Link>
    </Panel>
    <div className="growth-grid">
      <Panel id="content" title="הדפים המובילים"><div className="growth-table"><table><thead><tr><th>עמוד</th><th>צפיות</th><th>מבקרים</th></tr></thead><tbody>{traffic.pages.map(p=><tr key={p.path}><td><Link prefetch={false} href={p.path} target="_blank" rel="noopener">{groupName(p.path)}<small className="growth-path" dir="ltr">{p.path}</small></Link></td><td>{fmt(p.views)}</td><td>{fmt(p.visitors)}</td></tr>)}</tbody></table>{!traffic.pages.length&&<Empty/>}</div></Panel>
      <Panel id="acquisition" title="מקורות כניסה"><Rows rows={traffic.referrers}/><p className="growth-muted">כניסות ללא referrer אינן מיוחסות למקור מסוים.</p><h3>מכשירים</h3><Rows rows={traffic.devices}/><h3>מדינות</h3><Rows rows={traffic.countries}/></Panel>
      <Panel id="behavior" title="מה עושים באתר"><Link prefetch={false} href={"/admin/growth/navigation?"+period.query}>דוח מעברים בין דפים ציבוריים</Link><Rows rows={activity.map(a=>({name:actionLabel(a.kind),count:a._count._all})).sort((a,b)=>b.count-a.count)}/><h3>קהל הנרשמים החדשים</h3><Rows rows={personas.map(p=>({name:p.persona??"לא נבחר",count:p._count._all})).sort((a,b)=>b.count-a.count)}/></Panel>
      <Panel id="worksheets" title="דפי העבודה המבוקשים"><Link prefetch={false} href={"/admin/growth/previews?"+period.query}>באילו עמודים התצוגה המקדימה התקשתה להיטען?</Link><div className="growth-table"><table><thead><tr><th>דף</th><th>פעולות נמדדות</th></tr></thead><tbody>{topSheets.flatMap(r=>{const w=sheetBySlug.get(r.slug);return w?[<tr key={r.slug}><td><Link prefetch={false} href={"/worksheets/"+w.slug}>{w.title}</Link><small className="growth-path">{w.band}</small></td><td>{fmt(r._count.slug)}</td></tr>]:[]})}</tbody></table>{!topSheets.length&&<Empty/>}</div><p className="growth-muted">סכום אירועי הורדה, הדפסה, שיתוף ושמירה; לא משתמשים ייחודיים.</p></Panel>
    </div>
    <div id="growth-funnel"><Panel title="הרשמה לפי פעולה"><p className="growth-muted">ספירות ממבקרים שאישרו מדידה. היחס בין אירועים אינו שיעור המרה של אנשים ייחודיים. הטווח לפי ימי המדידה.</p><div className="growth-table"><table><thead><tr><th>פעולה</th><th>פתיחת טופס</th><th>הרשמות</th><th>כניסות</th><th>יחס הרשמות/פתיחות</th></tr></thead><tbody>{sortedFunnel.map(([a,v])=><tr key={a}><td>{actionLabel(a)}</td><td>{fmt(v.prompt)}</td><td>{fmt(v.registered)}</td><td>{fmt(v.login)}</td><td>{rate(v.registered,v.prompt)}</td></tr>)}</tbody></table>{!sortedFunnel.length&&<Empty/>}</div></Panel></div>
    <div className="growth-grid">
      <Panel id="news" title="מלאי תוכן והפקה"><div className="growth-mini-metrics"><Metric label="דפי עבודה" value={fmt(sheets.length)} hint="קטלוג ציבורי"/><Metric label="שיעורים" value={fmt(lessons.length)} hint="קטלוג ציבורי"/><Metric label="מדריכי מגזין" value={fmt(guides)} hint="פורסמו"/><Metric label="חדשות" value={fmt(newsTotal)} hint={fmt(news)+" בטווח"}/></div>
        <p id="news-freshness">פרסום אחרון בחדשות נכון לעכשיו (שעון ישראל): {latestNews && hoursSinceNews!==null ?
          <><time dateTime={latestNews.toISOString()}>{latestNews.toLocaleString("he-IL",{timeZone:"Asia/Jerusalem"})}</time> · {hoursSinceNews===0 ? "בשעה האחרונה" : "שעות מלאות מאז הפרסום: "+fmt(hoursSinceNews)}</>
          : "טרם פורסמו ידיעות"}</p>
        <p>סריקת חדשות אחרונה שהושלמה: {radar?.finishedAt?radar.finishedAt.toLocaleString("he-IL",{timeZone:"Asia/Jerusalem"}):"אין נתון"}.</p><Link prefetch={false} href="/admin/learning">לניהול התוכן והמערכת ←</Link></Panel>
      <Panel title="SEO ומנועי חיפוש"><p>Google Search Console: {gscConfigured?"קיימת תצורה. הסיכומים השמורים מוצגים גם כשהחיבור אינו זמין.":"אין חיבור מוגדר כעת. סיכומים קודמים עשויים להישאר זמינים."}</p><p>מפת האתר: <a href="/sitemap.xml" target="_blank" rel="noopener">sitemap.xml</a></p><IndexingTrend/><Link prefetch={false} href="/admin/analytics/search">ביצועי Google, בדיקת אינדוקס ומפות ←</Link><p><a href="https://www.bing.com/webmasters/" target="_blank" rel="noopener">Bing Webmaster Tools ←</a></p></Panel>
    </div>
    <CalendarInventory/>
    <div id="growth-coverage"><Panel title="לאן לכוון עכשיו — פערי תוכן">
      <div className="growth-coverage"><strong>{rate(cov.passed,cov.total)}</strong><span>{fmt(cov.passed)} מתוך {fmt(cov.total)} שילובי גיל, מקצוע ורמה עם לפחות עשרה דפים</span></div>
      <div className="growth-bar"><i style={{width:cov.total?100*cov.passed/cov.total+"%":"0%"}}/></div>
      <p className="growth-muted">מבוסס על מיפוי גיל ומקור לימודי. לא כולל נושאים שלא מופו; אינו מדד ביקוש או אישור משרד החינוך.</p>
      <div className="growth-table"><table><thead><tr><th>שכבה</th><th>הושלמו</th><th>חסרים</th><th>כיסוי</th></tr></thead><tbody>{cov.rows.map(r=><tr key={r.band}><td>{r.band}</td><td>{fmt(r.passed)} / {fmt(r.total)}</td><td>{fmt(r.total-r.passed)}</td><td>{rate(r.passed,r.total)}</td></tr>)}</tbody></table></div>
      {cov.missing.length > 0 && <><h3>הזדמנויות תוכן — עדיפות ראשונית למקצועות הליבה</h3><div className="growth-table"><table><thead><tr><th>גיל</th><th>מקצוע</th><th>רמה</th><th>דפים קיימים</th><th>השלמה</th></tr></thead><tbody>{cov.missing.map(c=><tr key={JSON.stringify([c.band,c.subject,c.level])}><td>{c.band}</td><td>{c.subject}</td><td>{c.level}</td><td>{c.count}</td><td><Link prefetch={false} href={"/worksheets?"+new URLSearchParams({band:c.band,subject:c.subject,level:c.level}).toString()}>חסרים {10-c.count} ←</Link></td></tr>)}</tbody></table></div></>}
      <HebrewCoverage summary={cov.hebrew}/>
      <WorkedExamples summary={workedExamples(lessons)}/>
      <EnglishPractice summary={englishPractice(lessons)}/>
      <GradeSubmissions/>
    </Panel></div>
    <Panel id="cost" title="עלויות ותפעול"><div className="growth-mini-metrics"><Metric label="הוצאות עריכה החודש" value={"$"+((spend._sum.billedMicros??0)/1e6).toFixed(2)} hint="ספר חיובים פנימי, UTC; לא חשבונית ספק"/><Metric label="חיובים שמורים שטרם נסגרו" value={"$"+((reserve._sum.reservedMicros??0)/1e6).toFixed(2)} hint="התחייבויות AI בעריכה בלבד"/></div><p className="growth-muted">לא כולל תשתית, חדשות ממקורות בתשלום או חיובי AI אחרים שאינם בספר העריכה.</p></Panel>
    <AnalyticsComparison period={period} counts={traffic.byDay}/>
    <ProviderStatus/>
    <StorageStatus/>
    <GrowthAssistant/>
    <Insights period={period} live={presence.active} gaps={cov.missing}/>
  </div>;
}
