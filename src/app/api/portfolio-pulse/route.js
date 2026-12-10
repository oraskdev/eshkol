import { verify } from 'node:crypto';
import { readReport, periodReport } from '@/lib/growth/portfolio-pulse';
const APPLICATION = "eshkol-a1";
const PUBLIC_KEY = "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx9kbEwoHSAtMqKg/nO3G\ntmMLMnYFoJxEHw7v6dXSS41S0wno1LZFhmpzHFmYdOq2x4ElRVjunjPGchPpSKFB\nkyIOSrBvuKSK5FHVIwD9rBPxxN4skjl+JHazT1e7Zdx1kpxwtSErYC0SkhkTKt22\nlkcxJ1mmCo4knTSL4jn4ggrbJ6Gm24/ujUzDqVNL6xHLPcITv+XXQywS4e0MWZar\nnvzGIlzQqYq1qK5bHpnNEmHkGIcbG1uJ3TE5nzeIK+7wwb9h9ggx1wUR2J95vyks\ni/ao0Nfs07s7v4z02BI93yepal9ImHRVtCC8Y9rjQk01LMxawtTc9XojlVs9BF2q\npwIDAQAB\n-----END PUBLIC KEY-----\n";
function authorized(request,campaign) {
  const timestamp = request.headers.get('x-pulse-time') ?? '';
  const signature = request.headers.get('x-pulse-signature') ?? '';
  if (!/^\d{10}$/.test(timestamp) || !/^[A-Za-z0-9+/=]{344}$/.test(signature)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 60) return false;
  return verify('RSA-SHA256', Buffer.from((campaign ? 'mystats/campaigns/v1:' + APPLICATION + ':' + campaign : 'portfolio-pulse/v1:' + APPLICATION) + ':' + timestamp), PUBLIC_KEY, Buffer.from(signature, 'base64'));
}
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };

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
