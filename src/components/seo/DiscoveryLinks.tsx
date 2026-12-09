import Link from "next/link";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { findResource } from "@/lib/learning/catalog";
import { instruments } from "@/lib/learning/tool-catalog";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { DISCOVERY_SECTIONS, SECTION_LABEL, dayKey, selectDiscovery, type DiscoveryLink, type DiscoveryRow } from "@/lib/seo/autopilot";
import "./discovery.css";

// "עוד דפים לגלות": plain internal links from pages Google already indexes (home, hubs) to pages
// the SEO autopilot found are not indexed yet. The list of paths is cached for an hour; titles come
// from the content catalogues. Renders nothing when the table is empty or the database is absent.

const loadRows = unstable_cache(
  async (): Promise<DiscoveryRow[]> => {
    try {
      return await prisma.seoUrlStatus.findMany({
        where: { inSitemap: true, coverageState: { not: null }, NOT: { verdict: { in: ["PASS", "ERROR"] } }, section: { in: [...DISCOVERY_SECTIONS] } },
        select: { path: true, section: true },
        orderBy: { path: "asc" },
        take: 5000,
      });
    } catch {
      return []; // No table (tests, fresh dev database) or the database is down: show nothing.
    }
  },
  ["seo-discovery-rows"],
  { revalidate: 3600, tags: ["seo-discovery"] },
);

let sheetTitles: Map<string, string> | null = null;
function titleOf(section: DiscoveryLink["section"], slug: string): string | undefined {
  if (section === "learn") return findResource(slug)?.title;
  if (section === "tools") return instruments.find((t) => t.slug === slug)?.title;
  sheetTitles ??= new Map(allWorksheets().map((w) => [w.slug, w.title]));
  return sheetTitles.get(slug);
}

/** Pure view: null when there is nothing to show. */
export function DiscoveryList({ links, heading = "עוד דפים לגלות" }: { links: DiscoveryLink[]; heading?: string }) {
  if (!links.length) return null;
  return (
    <section className="home-block seo-discovery" aria-labelledby="seo-discovery-title" dir="rtl">
      <h2 id="seo-discovery-title">{heading}</h2>
      <p className="seo-discovery-intro">שיעורים, כלים ודפי עבודה שנוספו לאתר לאחרונה – שווה להציץ.</p>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} prefetch={false}>
              <span className="seo-discovery-kind">{SECTION_LABEL[l.section]}</span>
              <span className="seo-discovery-title" dir="auto">{l.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function DiscoveryLinks({ heading, now = Date.now() }: { heading?: string; now?: number } = {}) {
  if (process.env.KITA_SEO_DISCOVERY === "off") return null;
  const rows = await loadRows().catch(() => []);
  if (!rows.length) return null;
  return <DiscoveryList links={selectDiscovery(rows, dayKey(now), titleOf)} heading={heading} />;
}
