import { isolateMath } from "@/lib/learning/math-direction";
import { getT } from "@/lib/i18n/server";
import Link from "next/link";
import { normalizeSearch } from "@/lib/learning/search";
import { studioItems } from "@/lib/learning/studio";
import { instruments } from "@/lib/learning/tool-catalog";

const destinations = [
  {
    href: "/calculators",
    title: "בחירת מחשבון",
    detail: "חישוב ציונים, מדידות, הסתברות ונוסחאות לפי הנתונים שלכם.",
  },
  {
    href: "/learn/triangle-area",
    title: "בניית תרגול במתמטיקה",
    detail: "בחרו רמת קושי ומספר שאלות, והפיקו גרסאות לתרגול שטח משולש.",
  },
  {
    href: "/ai-helper",
    title: "עזרה בהבנת שאלה",
    detail: "בחרו נושא וקראו דוגמה לפני בקשת הסבר אישי.",
  },
  {
    href: "/worksheets",
    title: "איתור דף עבודה מוכן",
    detail: "קראו שאלה לדוגמה ובדקו אם הדף מתאים לפני הדפסה.",
  },
  {
    href: "/dashboard#plan-heading",
    title: "תכנון מפגש למידה אישי",
    detail: "לחשבון הלמידה שלכם: תיקיות, לוח משימות וטיימר לתרגול ממוקד.",
  },
  ...studioItems.map((s) => ({
    href: "/studio/" + s.slug,
    title: s.title,
    detail: s.intro,
  })),
];

export async function ToolDirectory({ query }: { query: string }) {
  const tr = await getT();
  const term = normalizeSearch(query.trim());
  const matches = (text: string) => normalizeSearch(text).includes(term);
  const items = destinations.filter((s) => matches(s.title + " " + s.detail) || matches(tr(s.title) + " " + tr(s.detail)));
  // Preserve direct discovery of individual calculators from an existing /tools?q= link.
  if (term) {
    for (const t of instruments) {
      if (matches([t.title, t.description, t.group].join(" ")))
        items.push({
          href: "/tools/" + t.slug,
          title: t.title,
          detail: t.description,
        });
    }
    if (matches("מחשבון ציון משוקלל"))
      items.push({
        href: "/learn/weighted-grade",
        title: "מחשבון ציון משוקלל",
        detail: "מצרפים ציון עבודה וציון מבחן לפי משקלם באחוזים.",
      });
  }
  return (
    <>
      <form className="library-filter" action="/tools">
        <label>
          {tr("מה תרצו להכין או לחשב?")}
          <input id="catalog-search" name="q" defaultValue={query} />
        </label>
        <button>{tr("חיפוש")}</button>
      </form>
      <div className="resource-grid">
        {items.map((i) => (
          <Link key={i.href} href={i.href}>
            <strong dir="auto">{isolateMath(tr(i.title))}</strong>
            <p dir="auto">{isolateMath(tr(i.detail))}</p>
          </Link>
        ))}
      </div>
      {!items.length && (
        <p>
          {tr("לא נמצא כלי מתאים.")}{" "}<Link href="/tools">{tr("הצגת כל סוגי הכלים")}</Link>
        </p>
      )}
    </>
  );
}
