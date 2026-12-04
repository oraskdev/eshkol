import { growthPeriod } from "@/lib/growth/period";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { visitorStats } from "@/lib/services/visitor-stats";
export const dynamic="force-dynamic";
function field(value: string|number) {
  let text=String(value);
  if (/^[\s]*[=+\-@\t\r]/u.test(text)) text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
export async function GET(request: Request) {
  const auth=await requireZone("admin");
  if(!auth.isSuperAdmin) return new Response("Forbidden",{status:403,headers:{"Cache-Control":"private, no-store"}});
  const q=new URL(request.url).searchParams;
  const period=growthPeriod(Object.fromEntries(q));
  const {days,since,until}=period;
  if(period.invalid)return new Response("Invalid date range",{status:400,headers:{"Cache-Control":"private, no-store"}});
  const [traffic, newAccounts, actions]=await Promise.all([
    visitorStats(days,period),
    prisma.learningAccount.count({where:{createdAt:{gte:since,lt:until}}}),
    prisma.learningEvent.groupBy({by:["kind"],where:{at:{gte:since,lt:until}},_count:{_all:true}})
  ]);
  const rows:(string|number)[][]=[
    ["section","key","count","secondary","period_days"],
    ["summary","consented page views",traffic.views,"",days],
    ["summary","sum of daily visitor estimates",traffic.uniques,"",days],
    ["summary","new public learning accounts",newAccounts,"",days],
    ...traffic.byDay.map(r=>["daily",r.day,r.views,r.visitors,days]),
    ...traffic.pages.map(r=>["top public page",r.path,r.views,r.visitors,days]),
    ...traffic.referrers.map(r=>["referrer",r.name,r.count,"",days]),
    ...actions.map(a=>["action events",a.kind,a._count._all,"",days]),
  ];
  const body="\uFEFF"+rows.map(r=>r.map(field).join(",")).join("\r\n");
  return new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="kitaalef-growth-'+days+'d.csv"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
}
