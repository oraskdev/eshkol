export const publicSignals = ["preview-open","preview-error","installed","entry","navigation","engaged-seconds"] as const;
export function trafficChannel(referrer:string|null, medium="", source="") {
  const m=medium.toLowerCase(), src=source.toLowerCase();
  // Only explicit campaign media take precedence over search and social referrers.
  // Do not collect or persist click IDs to classify a visit.
  if (/^(cpc|ppc|cpm|cpv|display|paid(?:[-_]?(?:social|search|video|display|shopping))?)$/.test(m)) return "paid";
  if (/^(e-?mail|newsletter)$/.test(m) || /^(e-?mail|newsletter)$/.test(src)) return "email";
  // Shared links rarely carry a referrer (apps, WhatsApp), so a tagged source decides the channel.
  if (/^(whatsapp|telegram|sms|messenger)$/.test(src)) return "messaging";
  if (/^(facebook|fb|instagram|ig|tiktok|linkedin|youtube|twitter|x|pinterest|threads)$/.test(src) || /^(social|group|share)$/.test(m)) return "social";
  if (/^(google|bing|duckduckgo|yahoo)$/.test(src) && /^(organic)?$/.test(m)) return "organic-search";
  if (!referrer) return src ? "referral" : "direct-unattributed";
  if (/(^|\.)(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)$/.test(referrer))return "ai-referral";
  if (/(^|\.)(google\.(co\.il|com)|bing\.com|duckduckgo\.com|search\.yahoo\.com|yandex\.(ru|com))$/.test(referrer))return "organic-search";
  if (/(^|\.)(facebook\.com|instagram\.com|tiktok\.com|linkedin\.com|youtube\.com|t\.co|x\.com|pinterest\.com|threads\.net)$/.test(referrer))return "social";
  if (/(^|\.)(whatsapp\.com|wa\.me|t\.me|telegram\.org)$/.test(referrer))return "messaging";
  return "referral";
}
/** Lower-case token from a utm value: letters, digits, "_" and "-", up to 48 characters, else "". */
export function utmToken(raw:unknown){
  if(typeof raw!=="string")return "";
  const v=raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,48}$/.test(v)?v:"";
}
export function clientFamily(ua:string){
  const browser=/Edg\//.test(ua)?"Edge":/Firefox|FxiOS/.test(ua)?"Firefox":/Chrome|CriOS/.test(ua)?"Chrome":/Safari/.test(ua)?"Safari":"Other";
  const os=/Android/.test(ua)?"Android":/iPhone|iPad/.test(ua)?"iOS":/Windows/.test(ua)?"Windows":/Macintosh/.test(ua)?"macOS":/Linux/.test(ua)?"Linux":"Other";
  return {browser,os};
}
