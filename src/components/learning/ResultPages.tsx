import { getT } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/config";

type Props = {
  path: string;
  filters: Record<string, string | undefined>;
  current: number;
  pages: number;
};

export async function ResultPages({ path, filters, current, pages }: Props) {
  if (pages < 2) return null;
  const t = await getT();
  const links = [1, current - 10, current - 1, current, current + 1, current + 10, pages];
  const visible = [...new Set(links.filter(n => n >= 1 && n <= pages))];
  function url(page: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    if (page > 1) params.set("page", String(page));
    return localePath(t.locale, path) + (params.size ? "?" + params : "") + "#results";
  }
  return (
    <nav className="result-pages" aria-label={t("עמודי תוצאות")}>
      {visible.map((n, index) => (
        <span key={n}>
          {index > 0 && n > visible[index - 1] + 1 && <span aria-hidden="true">…</span>}
          {n === current ? (
            <b aria-current="page">{n}</b>
          ) : (
            <a href={url(n)} rel={n === current + 1 ? "next" : n === current - 1 ? "prev" : undefined}>
              {n}
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
