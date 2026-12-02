import { verify } from 'node:crypto';
const APPLICATION = "eshkol-a1";
const PUBLIC_KEY = "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx9kbEwoHSAtMqKg/nO3G\ntmMLMnYFoJxEHw7v6dXSS41S0wno1LZFhmpzHFmYdOq2x4ElRVjunjPGchPpSKFB\nkyIOSrBvuKSK5FHVIwD9rBPxxN4skjl+JHazT1e7Zdx1kpxwtSErYC0SkhkTKt22\nlkcxJ1mmCo4knTSL4jn4ggrbJ6Gm24/ujUzDqVNL6xHLPcITv+XXQywS4e0MWZar\nnvzGIlzQqYq1qK5bHpnNEmHkGIcbG1uJ3TE5nzeIK+7wwb9h9ggx1wUR2J95vyks\ni/ao0Nfs07s7v4z02BI93yepal9ImHRVtCC8Y9rjQk01LMxawtTc9XojlVs9BF2q\npwIDAQAB\n-----END PUBLIC KEY-----\n";
function authorized(request,campaign) {
  const timestamp = request.headers.get('x-pulse-time') ?? '';
  const signature = request.headers.get('x-pulse-signature') ?? '';
  if (!/^\d{10}$/.test(timestamp) || !/^[A-Za-z0-9+/=]{344}$/.test(signature)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 60) return false;
  return verify('RSA-SHA256', Buffer.from((campaign ? 'mystats/campaigns/v1:' + APPLICATION + ':' + campaign : 'portfolio-pulse/v1:' + APPLICATION) + ':' + timestamp), PUBLIC_KEY, Buffer.from(signature, 'base64'));
}
import { prisma } from '@/lib/db';
async function query(text) { return await prisma.$queryRawUnsafe(text); }
const queries = {
  "counts": "SELECT count(*)::int AS accounts, (count(*) FILTER (WHERE \"createdAt\" >= CURRENT_TIMESTAMP - interval '24 hours'))::int AS \"new24\", (count(*) FILTER (WHERE \"createdAt\" >= CURRENT_TIMESTAMP - interval '48 hours' AND \"createdAt\" < CURRENT_TIMESTAMP - interval '24 hours'))::int AS \"previous24\" FROM \"User\" WHERE \"createdAt\" < CURRENT_TIMESTAMP",
  "visitors": "SELECT count(DISTINCT visitor)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= CURRENT_TIMESTAMP - interval '30 days' AND \"createdAt\" < CURRENT_TIMESTAMP",
  "pageviews": "SELECT count(*)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= CURRENT_TIMESTAMP - interval '30 days' AND \"createdAt\" < CURRENT_TIMESTAMP",
  "channels": "SELECT CASE WHEN nullif(referrer,'') IS NULL THEN 'Direct / unknown' ELSE 'Referred' END AS label, count(*)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= CURRENT_TIMESTAMP - interval '30 days' AND \"createdAt\" < CURRENT_TIMESTAMP GROUP BY 1 ORDER BY n DESC, label LIMIT 20",
  "entries": "SELECT CASE WHEN path = '/' THEN '/' WHEN split_part(path,'/',2) ~ '^[a-z][a-z-]{0,38}$' THEN '/'||split_part(path,'/',2) ELSE '/other' END AS label, count(*)::int AS n FROM (SELECT DISTINCT ON (visitor) path FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= CURRENT_TIMESTAMP - interval '30 days' AND \"createdAt\" < CURRENT_TIMESTAMP ORDER BY visitor, \"createdAt\", id) x WHERE TRUE GROUP BY 1 ORDER BY n DESC, label LIMIT 20",
  "users": "SELECT 'Account '||row_number() OVER (ORDER BY \"createdAt\",id)::text AS alias, to_char(\"createdAt\" AT TIME ZONE 'UTC','YYYY-MM-DD') AS joined, NULL::text AS \"lastActive\" FROM \"User\" WHERE \"createdAt\" < now() ORDER BY \"createdAt\" DESC,id DESC LIMIT 100"
};
async function readReport() {
  const report = { ...{"source": "Registered accounts \u00b7 application database", "period": "Last 30 days", "channelBasis": "Public pageviews by referrer availability, last 30 days", "entryBasis": "First observed public path group per visitor in the last 30 days"}, asOf: new Date().toISOString() };
  for (const [kind, statement] of Object.entries(queries)) {
    try {
      const rows = await query(statement);
      if (kind === 'counts' || kind === 'traffic') {
        for (const [key, value] of Object.entries(rows[0] || {})) {
          if (['accounts','new24','previous24','visitors','sessions','pageviews'].includes(key) && value != null) report[key] = Number(value);
        }
      } else if (kind === 'channels' || kind === 'entries') {
        report[kind] = rows.map(row => ({ label: String(row.label || 'Unknown').slice(0, 160), count: Number(row.n) }));
      } else if (kind === 'users') {
        report.users = rows.map(row => ({ alias: row.alias, joined: row.joined, lastActive: row.lastActive }));
      } else if (rows[0]?.n != null) report[kind] = Number(rows[0].n);
    } catch {
      // Optional analytics tables may have a different migration history from accounts.
      (report.unavailable ??= []).push(kind);
    }
  }
  if (report.accounts == null && report.visitors == null && report.pageviews == null && !report.channels && !report.entries) throw Error('No source observations');
  return report;
}
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };

const periodQueries={
  "signups": "SELECT count(*)::int AS n FROM \"User\" WHERE \"createdAt\" < $2::timestamptz AND \"createdAt\" >= $1::timestamptz",
  "visitors": "SELECT count(DISTINCT visitor)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz",
  "pageviews": "SELECT count(*)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz",
  "channels": "SELECT CASE WHEN nullif(referrer,'') IS NULL THEN 'Direct / unknown' ELSE 'Referred' END AS label, count(*)::int AS n FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz GROUP BY 1 ORDER BY n DESC, label LIMIT 20",
  "entries": "SELECT CASE WHEN path = '/' THEN '/' WHEN split_part(path,'/',2) ~ '^[a-z][a-z-]{0,38}$' THEN '/'||split_part(path,'/',2) ELSE '/other' END AS label, count(*)::int AS n FROM (SELECT DISTINCT ON (visitor) path FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz ORDER BY visitor, \"createdAt\", id) x WHERE TRUE GROUP BY 1 ORDER BY n DESC, label LIMIT 20"
};
async function periodReport(campaign){
  const [range,first,last]=campaign.split('.');
  const today=new Date();today.setUTCHours(0,0,0,0);
  const day=86400000;
  const length={today:1,yesterday:1,'7d':7,'30d':30,'90d':90}[range];
  const custom=/^custom\.\d{4}-\d{2}-\d{2}\.\d{4}-\d{2}-\d{2}$/.test(campaign);
  if(!custom && (!length || campaign!==range))throw Error('Invalid range');
  const end=custom?Date.parse(last)+day:today.getTime()+(range==='yesterday'?0:day);
  const start=custom?Date.parse(first):end-length*day;
  if(!(end>start && end-start<=90*day && end<=today.getTime()+day))throw Error('Invalid range');
  const iso=t=>new Date(t).toISOString();
  const prev=start-(end-start);
  const report={asOf:new Date().toISOString(),timezone:'UTC',from:iso(start).slice(0,10),to:iso(end-day).slice(0,10),prevFrom:iso(prev).slice(0,10),prevTo:iso(start-day).slice(0,10),channelBasis:"Public pageviews by referrer availability, selected period"};
  const read=async(sql,a,b)=>prisma.$queryRawUnsafe(sql,iso(a),iso(b));
  for(const [key,sql] of Object.entries(periodQueries)){
    try{
      const rows=await read(sql,start,end);
      if(key==='channels'||key==='entries')report[key]=rows.map(r=>({label:String(r.label),count:Number(r.n)}));
      else{
        report[key]=Number(rows[0].n);
        if(key==='visitors'||key==='signups'){
         const previous=await read(sql,prev,start);
         report[key==='visitors'?'previousVisitors':'previousSignups']=Number(previous[0].n);
        }
      }
    }catch{/* Optional dimensions depend on the production migrations. */}
  }


  const search={basis:"Visitor identifiers rotate at midnight in Israel. The period count uses rotating identifiers. Daily charts use UTC.",visitorLabel:"Measured visitor IDs"};
  const details={
    "daily": "SELECT to_char(\"createdAt\"::timestamptz AT TIME ZONE 'UTC','YYYY-MM-DD') AS day,count(distinct visitor)::int AS visitors,count(*)::int AS pageviews FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz GROUP BY 1 ORDER BY 1",
    "pages": "SELECT CASE WHEN path='/' THEN '/' WHEN split_part(path,'/',2) IN ('about','pricing','login','signup','register','blog','news','activities','map','contact','guides','events') THEN '/'||split_part(path,'/',2) ELSE 'Other pages' END AS label,count(distinct visitor)::int AS visitors,count(*)::int AS pageviews FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz GROUP BY 1 ORDER BY pageviews DESC",
    "channels": "SELECT CASE WHEN lower(coalesce('','')) IN ('chatgpt','openai','chatgpt.com','perplexity','perplexity.ai','claude','gemini','copilot') OR lower(split_part(split_part(regexp_replace(coalesce(referrer,''),'^https?://','','i'), '/',1),':',1)) ~ '(^|[.])(chatgpt[.]com|openai[.]com|perplexity[.]ai|claude[.]ai|gemini[.]google[.]com|copilot[.]microsoft[.]com)$' THEN 'AI assistants' WHEN lower(coalesce('','')) IN ('google','bing','duckduckgo','yandex') OR lower(split_part(split_part(regexp_replace(coalesce(referrer,''),'^https?://','','i'), '/',1),':',1)) ~ '(^|[.])(google[.](com|co[.]uk|co[.]il|ae|de|fr)|bing[.]com|duckduckgo[.]com|search[.]yahoo[.]com|yandex[.]ru)$' THEN 'Search referrals' WHEN coalesce('','')<>'' OR coalesce(referrer,'')<>'' THEN 'Other referrals or tags' ELSE 'Direct / unknown' END AS label,count(distinct visitor)::int AS visitors,count(*)::int AS pageviews FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz GROUP BY 1 ORDER BY pageviews DESC",
    "totals": "SELECT count(distinct visitor)::int AS visitors,count(*)::int AS pageviews FROM \"PageView\" WHERE (path IN ('/','/about','/class-committee-ideas','/accessibility','/cookies') OR path LIKE '/activities/%') AND \"createdAt\" >= $1::timestamptz AND \"createdAt\" < $2::timestamptz"
};
  await Promise.all(Object.entries(details).map(async ([kind,sql])=>{
    try {
      const rows=await read(sql,start,end);
      if(kind==='totals')Object.assign(search,rows[0]);
      else if(kind==='daily'){
        const byDay=new Map(rows.map(r=>[r.day,r]));
        search.daily=Array.from({length:Math.round((end-start)/day)},(_,i)=>{
          const date=iso(start+i*day).slice(0,10);
          return byDay.get(date) || {day:date,visitors:0,pageviews:0};
        });
      }else search[kind]=rows;
    }catch{/* Only publish dimensions that the database measured. */}
  }));
  if(search.channels)search.assistantVisitors=Number(search.channels.find(r=>r.label==='AI assistants')?.visitors ?? 0);
  report.search=search;
  if(report.signups==null && report.visitors==null)throw Error('No observations');
  return report;
}

export async function GET(request) {
  const campaign=new URL(request.url).searchParams.get('campaign');
  if (!authorized(request,campaign)) return Response.json({ error: 'Forbidden' }, { status: 403, headers });
  try {
    if(campaign)return Response.json({appId:APPLICATION,campaign:await periodReport(campaign)},{headers});
    const report = await readReport();
    return Response.json({ appId: APPLICATION, report }, { headers });
  } catch {
    return Response.json({ error: 'Application data unavailable' }, { status: 503, headers });
  }
}
