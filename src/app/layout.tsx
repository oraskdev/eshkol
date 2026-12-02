import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/public-site";
import { SoundProvider } from "@/components/ui/sound";
import { ServiceWorkerRegister } from "@/components/ui/pwa";
import { NikudProvider } from "@/components/ui/nikud";
import { SitePreferences } from "@/components/ui/SitePreferences";
import "./preferences.css";
import { PageTracker } from "@/components/ui/PageTracker";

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <NikudProvider defaultOn={process.env.NIKUD_DEFAULT !== "off"}>
          <SoundProvider>
            {children}
          </SoundProvider>
        </NikudProvider>
        <ServiceWorkerRegister />
        <SitePreferences />
        <PageTracker />
      </body>
    </html>
  );
}
