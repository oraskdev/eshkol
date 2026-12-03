import { SiteFrame } from "@/components/marketing/SiteFrame";
import { centers, type Center } from "@/lib/learning/catalog";
import { publicMetadata } from "@/lib/public-site";
import { Catalog } from "./Catalog";
export function hubMeta(center: Center) {
  const [title, desc] = centers[center];
  return publicMetadata("/" + center, title + " | KitaAlef", desc);
}
export function Hub({
  center,
  filters,
}: {
  center: Center;
  filters: Record<string, string>;
}) {
  const [title, desc] = centers[center];
  const val = (s: unknown) => (typeof s === "string" ? s.slice(0, 100) : "");
  return (
    <SiteFrame>
      <section className="library">
        <header>
          <h1>{title}</h1>
          <p>{desc}</p>
        </header>
        <Catalog
          institution={val(filters.institution)}
          center={center}
          q={val(filters.q)}
          band={val(filters.band)}
          subject={val(filters.subject)}
        />
      </section>
    </SiteFrame>
  );
}
