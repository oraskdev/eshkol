import { getPublication } from "@/lib/editorial/read";
import { editionsFor } from "@/lib/editorial/news-editions";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/public-site";
import { SoundProvider } from "@/components/ui/sound";
import { ServiceWorkerRegister } from "@/components/ui/pwa";
import { NikudProvider } from "@/components/ui/nikud";
import { SitePreferences } from "@/components/ui/SitePreferences";
import "./preferences.css";
import { PageTracker } from "@/components/ui/PageTracker";
import { GoogleTagManager } from "@/components/ui/GoogleTagManager";
import { gtmHeadSnippet } from "@/lib/gtm";
import { publicBrowsingPath } from "@/lib/public-site";
import { dirOf, isTranslated, LOCALES, localePath } from "@/lib/i18n/config";
import { CHROME, getFrame, getPath } from "@/lib/i18n/server";
import { LocaleProvider } from "@/lib/i18n/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "KitaAlef", template: "%s · KitaAlef" },
  applicationName: "KitaAlef",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "KitaAlef", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#161631",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, native }, path] = await Promise.all([getFrame(), getPath()]);
  const slug = /^\/news\/([a-z0-9-]+)$/.exec(path)?.[1];
  const row = slug && slug !== "editorial" ? await getPublication("news",slug) : null;
  const translated = isTranslated(path) || (row && editionsFor(row));
  return (
    <html lang={locale} dir={dirOf(locale)}>
      <head>
        {publicBrowsingPath(path) && <script id="kita-gtm" dangerouslySetInnerHTML={{ __html: gtmHeadSnippet() }} />}
        {translated ? (
          <>
            {LOCALES.map((l) => (
              <link key={l} rel="alternate" hrefLang={l} href={SITE + localePath(l, path)} />
            ))}
            <link rel="alternate" hrefLang="x-default" href={SITE + path} />
          </>
        ) : locale !== "he" && !native ? (
          // Served for readers, kept out of search until the page is translated.
          <meta name="robots" content="noindex, follow" />
        ) : null}
      </head>
      <body>
        <LocaleProvider locale={locale} dict={CHROME[locale]} native={native}>
        <NikudProvider defaultOn={process.env.NIKUD_DEFAULT !== "off"}>
          <SoundProvider>
            {children}
          </SoundProvider>
        </NikudProvider>
        <ServiceWorkerRegister />
        <SitePreferences />
        <PageTracker />
        <GoogleTagManager />
        </LocaleProvider>
      </body>
    </html>
  );
}
