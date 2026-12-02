import { verify } from 'node:crypto';
const APPLICATION = "eshkol-a1";
const PUBLIC_KEY = "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx9kbEwoHSAtMqKg/nO3G\ntmMLMnYFoJxEHw7v6dXSS41S0wno1LZFhmpzHFmYdOq2x4ElRVjunjPGchPpSKFB\nkyIOSrBvuKSK5FHVIwD9rBPxxN4skjl+JHazT1e7Zdx1kpxwtSErYC0SkhkTKt22\nlkcxJ1mmCo4knTSL4jn4ggrbJ6Gm24/ujUzDqVNL6xHLPcITv+XXQywS4e0MWZar\nnvzGIlzQqYq1qK5bHpnNEmHkGIcbG1uJ3TE5nzeIK+7wwb9h9ggx1wUR2J95vyks\ni/ao0Nfs07s7v4z02BI93yepal9ImHRVtCC8Y9rjQk01LMxawtTc9XojlVs9BF2q\npwIDAQAB\n-----END PUBLIC KEY-----\n";
function authorized(request) {
  const timestamp = request.headers.get('x-pulse-time') ?? '';
  const signature = request.headers.get('x-pulse-signature') ?? '';
  if (!/^\d{10}$/.test(timestamp) || !/^[A-Za-z0-9+/=]{344}$/.test(signature)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 60) return false;
  return verify('RSA-SHA256', Buffer.from('portfolio-pulse/v1:' + APPLICATION + ':' + timestamp), PUBLIC_KEY, Buffer.from(signature, 'base64'));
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
export async function GET(request) {
  if (!authorized(request)) return Response.json({ error: 'Forbidden' }, { status: 403, headers });
  try {
    const report = await readReport();
    return Response.json({ appId: APPLICATION, report }, { headers });
  } catch {
    return Response.json({ error: 'Application data unavailable' }, { status: 503, headers });
  }
}
