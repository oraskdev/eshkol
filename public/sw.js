/* ESHKOL A1 service worker — app-shell caching with an offline fallback.
   Private pages and API responses are never cached. */
const VERSION = "kitaalef-learning-v5";
const SHELL = ["/offline", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Immutable build assets + icons: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Page navigations: always network (content is private and live);
  // show the friendly offline page when there is no connection.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then((response) => {
      // Only replace an upstream outage on a direct public page visit. Never
      // retry a request automatically or substitute content for an auth gate.
      if (req.destination !== "document" || response.redirected ||
          ![502, 503, 504].includes(response.status) ||
          !(url.pathname === "/" || /^\/learn(?:\/[a-z0-9-]+)?\/?$/.test(url.pathname))) {
        return response;
      }
      return temporaryOutage(response, /^\/learn\/?$/.test(url.pathname));
    }, () => caches.match("/offline")));
  }
});

// No app assets are required while the server is restarting. An empty relative
// link retries the same path and query without interpolating visitor data.
function temporaryOutage(response, library) {
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  });
  const retryAfter = response.headers.get("Retry-After");
  if (retryAfter) headers.set("Retry-After", retryAfter);
  return new Response(`<!doctype html>
<html lang="he" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>העמוד לא זמין כרגע · כיתה א׳</title>
<style>
*{box-sizing:border-box}
body{background:#eef7fa;color:#153958;font:1.05rem/1.6 system-ui,sans-serif;margin:0;padding:1rem;min-height:100dvh;display:grid;place-items:center}
main{max-width:31rem;background:white;border:1px solid #c5dee6;border-radius:1.25rem;padding:clamp(1rem,5vw,2rem)}
small{color:#075c65;font-weight:700}
h1{font-size:clamp(1.45rem,5vw,2rem);line-height:1.25;margin:.6rem 0}
a,summary{display:block;cursor:pointer;font-weight:700;padding:.75rem;border-radius:.65rem}
a{background:#075c65;color:white;text-align:center}
aside{margin-top:1.5rem;padding:1rem;background:#f1f6fc;border-radius:.85rem}
summary{display:list-item;color:#164879;padding-inline:0}
:focus-visible{outline:3px solid #8835a4;outline-offset:3px}
</style></head><body><main>
<small>כיתה א׳</small>
<h1>העמוד לא זמין כרגע</h1>
<p>השרת לא הצליח להציג את העמוד. אפשר לנסות לפתוח אותו שוב בעוד דקה.</p>
<a href="">ניסיון נוסף באותו עמוד</a>
<aside aria-label="אתגר קצר"><strong>בינתיים, שאלה קטנה</strong>
${library ? `<p>בחמישה משחקים הובקעו 0, 1, 1, 3 ו־5 שערים. מה החציון ומה הממוצע?</p>
<details><summary>הצגת הפתרון</summary>החציון הוא שער אחד, הערך השלישי ברשימה המסודרת. בסך הכול הובקעו עשרה שערים בחמישה משחקים, ולכן הממוצע הוא שני שערים למשחק.</details>`
: `<p>מתוך 20 דקות של משחק, 3 דקות הוקדשו להפסקה. כמה אחוזים מהזמן שיחקו?</p>
<details><summary>הצגת הפתרון</summary>שיחקו 17 דקות. כל דקה היא 5 אחוזים מהזמן, ולכן שיחקו 85 אחוזים מהזמן.</details>`}</aside>
</main></body></html>`, { status: response.status, headers });
}
