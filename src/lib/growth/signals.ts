export const publicSignals = ["preview-open","preview-error","installed","entry","navigation","engaged-seconds"] as const;
export function trafficChannel(referrer:string|null, medium="") {
  if (/^(cpc|ppc|paid|paid_social|display)$/i.test(medium)) return "paid";
  if (!referrer) return "direct-unattributed";
  if (/(^|\.)(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(referrer))return "ai-referral";
  if (/(^|\.)(google\.(co\.il|com)|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(referrer))return "organic-search";
  if (/(^|\.)(facebook\.com|instagram\.com|tiktok\.com|linkedin\.com|youtube\.com|t\.co|x\.com)$/.test(referrer))return "social";
  return "referral";
}
export function clientFamily(ua:string){
  const browser=/Edg\//.test(ua)?"Edge":/Firefox|FxiOS/.test(ua)?"Firefox":/Chrome|CriOS/.test(ua)?"Chrome":/Safari/.test(ua)?"Safari":"Other";
  const os=/Android/.test(ua)?"Android":/iPhone|iPad/.test(ua)?"iOS":/Windows/.test(ua)?"Windows":/Macintosh/.test(ua)?"macOS":/Linux/.test(ua)?"Linux":"Other";
  return {browser,os};
}
