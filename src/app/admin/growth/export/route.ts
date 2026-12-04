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
  const requested=Number(new URL(request.url).searchParams.get("d"));
  const days=[1,7,30,90].includes(requested)?requested:7;
  const since=new Date(Date.now()-days*864e5);
  const [traffic, newAccounts, actions]=await Promise.all([
    visitorStats(days),
    prisma.learningAccount.count({where:{createdAt:{gte:since}}}),
    prisma.learningEvent.groupBy({by:["kind"],where:{at:{gte:since}},_count:{_all:true}})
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
