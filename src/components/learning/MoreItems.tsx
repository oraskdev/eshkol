import { getT } from "@/lib/i18n/server";
import { NUMBER_LOCALE } from "@/lib/i18n/config";

/**
 * The rest of a long list, folded. Every link stays in the page (for search engines and for the
 * browser's own search), but a visitor sees the first screenfuls and not a hundred of them.
 */
export async function MoreItems({ count, title, children }: { count: number; title?: string; children: React.ReactNode }) {
  if (count < 1) return null;
  const t = await getT(), n = new Intl.NumberFormat(NUMBER_LOCALE[t.locale]).format(count);
  return (
    <details className="more-items">
      <summary>{title ? <>{title} <bdi>({n})</bdi></> : t("הצגת עוד {n}").replace("{n}", n)}</summary>
      {children}
    </details>
  );
}
