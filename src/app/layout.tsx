import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getBrand } from "@/lib/classroom";
import { SoundProvider } from "@/components/ui/sound";
import { ServiceWorkerRegister } from "@/components/ui/pwa";
import { Splash } from "@/components/ui/Splash";
import { NikudProvider } from "@/components/ui/nikud";
import { PageTracker } from "@/components/ui/PageTracker";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const b = await getBrand();
  return {
    title: { default: b.appNameHe, template: `%s · ${b.appNameHe}` },
    description: b.slogan,
    applicationName: b.appNameEn,
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: b.appNameHe, statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#6525d3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const b = await getBrand();
  return (
    <html lang="he" dir="rtl">
      <body>
        <NikudProvider defaultOn={process.env.NIKUD_DEFAULT !== "off"}>
          <SoundProvider>
            <Splash nameHe={b.appNameHe} slogan={b.slogan} />
            {children}
          </SoundProvider>
        </NikudProvider>
        <ServiceWorkerRegister />
        <PageTracker />
      </body>
    </html>
  );
}
