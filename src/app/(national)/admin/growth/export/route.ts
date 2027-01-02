import { workedExamples, exampleRows } from "@/lib/growth/worked-examples";
import { allResources } from "@/lib/learning/catalog";
import { englishPractice, englishPracticeRows } from "@/lib/growth/english-practice";
import { dailyNewsTarget } from "@/lib/growth/news-day";
import { newsEditionReport, weeklyActivitySources } from "@/lib/growth/news-edition-report";
import { editionInspections } from "@/lib/growth/news-inspections";
import { navigationSection, publicNavigation, previewMetric, publicPreviewEvents } from "@/lib/growth/navigation";
import { growthPeriod } from "@/lib/growth/period";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { nationalTraffic } from "@/lib/growth/national-traffic";
import { dailyTrafficRows } from "@/lib/growth/traffic-days";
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
  const kind = q.get("report");
  if (q.getAll("report").some(name => name === "english-practice" || name === "worked-examples")) {
    const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
    if (q.size !== 1)
      return new Response("Use the current inventory without date filters", { status: 400, headers });
    if (kind === "worked-examples") {
      const current = workedExamples(allResources());
      if (!current) return new Response("Inventory unavailable", { status: 503, headers });
      return csv(exampleRows(current), "worked-examples");
    }
    const summary = englishPractice(allResources());
    if (!summary) return new Response("Inventory unavailable", { status: 503, headers });
    return csv(englishPracticeRows(summary), "english-practice");
  }
  if (kind === "news-editions" || kind === "news-week" || kind === "news-activity-gaps" || kind === "news-sources") {
    const headers = { "Cache-Control":"private, no-store", "X-Robots-Tag":"noindex" };
    // News reports roll over at Jerusalem midnight. Never silently shift an old link.
    if (Array.from(q.keys()).some(key => key !== "report" && key !== "day") ||
        q.getAll("report").length !== 1 || q.getAll("day").length !== 1)
      return new Response("Invalid edition request", { status:400, headers });
    try {
      const report = await newsEditionReport(new Date());
      if (q.get("day") !== report.date)
        return new Response("Refresh the daily news report", { status:409, headers });
      if (kind === "news-sources") {
        const days = report.previous.slice().reverse();
        return csv([
          ["jerusalem_day", "published_stories", "supporting_source_required", "matched_pairs", "needs_review"],
          ...days.map(({ date, published, supporting: { required, matched } }) =>
            [date, published, required, matched, required - matched]),
        ], "news-sources-" + days[0].date + "-" + days[days.length - 1].date);
      }
      if (kind === "news-activity-gaps") {
        const days = report.previous.slice().reverse();
        const start = days[0].date, end = days[days.length - 1].date;
        // Same groups as the weekly panel. Unknown sources do not share a denominator.
        return csv([
          ["from_jerusalem","through_jerusalem","source_match","publisher_host","complete_stories",
            "with_activity","without_activity","days_with_gaps","oldest_gap_jerusalem"],
          ...weeklyActivitySources(days).map(({ host, complete, stories, dates, articles }) => [
            start, end, host ? "matched" : "unmatched", host ?? "", complete ?? "",
            complete === null ? "" : complete - stories, stories, dates, articles[0].date,
          ]),
        ], "news-activity-gaps-"+start+"-"+end);
      }
      if (kind === "news-week") {
        const days = report.previous.slice().reverse();
        return csv([
          ["jerusalem_day","language","published_stories","available_editions","missing_or_outdated","daily_target","story_shortfall","edition_shortfall"],
          ...days.flatMap(day => day.languages.map(({locale, count, remaining}) => [
            day.date, locale, day.published, count, day.published - count, dailyNewsTarget,
            Math.max(0, dailyNewsTarget - day.published), remaining,
          ])),
        ], "news-week-"+days[0].date+"-"+days[days.length-1].date);
      }
      const rows = await editionInspections(report);
      return csv([
        ["jerusalem_day","language","public_path","updated_utc","revision_date","checked_utc","crawl_utc","evidence_timing","stored_result","timing_note","canonical_choice"],
        ...rows.map(row => [report.date, row.locale, row.path, row.updated, row.revised ?? "",
          row.checked ?? "", row.crawl ?? "", row.group, row.status, row.timing ?? "", row.canonical]),
      ], "news-editions-"+report.date);
    } catch {
      return new Response("Edition records unavailable", { status:503, headers });
    }
  }
  const period=growthPeriod(Object.fromEntries(q));
  const {days,since,until}=period;
  if(period.invalid)return new Response("Invalid date range",{status:400,headers:{"Cache-Control":"private, no-store"}});
  if (q.get("report") === "previews") {
    const metric = previewMetric(q.get("metric"));
    const items = await publicPreviewEvents(period, navigationSection(q.get("section") ?? ""), metric);
    return csv([["public_page", "event", "observed_count", "last_observed_utc_day", "from_utc", "through_utc"],
      ...items.map(item => [item.path, metric === "opens" ? "preview-open" : "preview-error",
        item.count, item.lastDay, period.first, period.last])], "previews-"+metric+"-"+period.first+"-"+period.last);
  }
  if (q.get("report") === "navigation") {
    const pairs = await publicNavigation(period, navigationSection(q.get("origin") ?? ""), navigationSection(q.get("destination") ?? ""));
    return csv([["origin","destination","observed_transitions","first_utc_day","last_utc_day"],
      ...pairs.map(p => [p.from,p.to,p.count,period.first,period.last])], "navigation-"+period.first+"-"+period.last);
  }
  const [traffic, newAccounts, actions]=await Promise.all([
    nationalTraffic(period),
    prisma.learningAccount.count({where:{createdAt:{gte:since,lt:until}}}),
    prisma.learningEvent.groupBy({by:["kind"],where:{at:{gte:since,lt:until}},_count:{_all:true}})
  ]);
  const rows:(string|number)[][]=[
    ["section","key","count","secondary","period_days","visibility","utc_day_state"],
    ["summary","consented page views",traffic.views ?? "","",days,"visible days only",""],
    ["summary","sum of daily visitor estimates",traffic.uniques ?? "","",days,"visible days only",""],
    ["summary","new public learning accounts",newAccounts,"",days,"",""],
    ...dailyTrafficRows(period,traffic.byDay),
    ...traffic.pages.map(r=>["top public page",r.path,r.views,r.visitors,days,"visible days only",""]),
    ...traffic.referrers.map(r=>["referrer",r.name,r.count,"",days,"visible days only",""]),
    ...actions.map(a=>["action events",a.kind,a._count._all,"",days,"",""]),
  ];
  return csv(rows,period.first+"-"+period.last);
}

function csv(rows:(string|number)[][], filename:string) {
  const body="\uFEFF"+rows.map(r=>r.map(field).join(",")).join("\r\n");
  return new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="kitaalef-growth-'+filename+'.csv"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
}
