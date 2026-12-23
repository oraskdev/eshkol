import { isolateMath } from "@/lib/learning/math-direction";
import { localePath } from "@/lib/i18n/config";
import { scaledGraph } from "@/lib/learning/scaled-graphs";
import { practiceCounts, practiceHeadings } from "@/lib/learning/measurement-practice";
import styles from "./LibraryPractice.module.css";
import pathStyles from "./StatisticsPath.module.css";
import { StatisticsPath } from "./StatisticsPath";
import { notFound } from "next/navigation";
import { resultPage } from "@/lib/learning/result-pages";
import { ResultPages } from "./ResultPages";
import Link from "next/link";
import { allResources } from "@/lib/learning/catalog";
import { instruments } from "@/lib/learning/tool-catalog";
import { worksheetEntries } from "@/lib/learning/worksheet-filters";
import { gameIndex } from "@/lib/learning/game-index";
import {
  grades,
  libraryQuery,
  matchesLearningBand,
  normalizeSearch,
} from "@/lib/learning/search";
import { getT } from "@/lib/i18n/server";
import { bandName, formatNumber } from "./Catalog";

type Entry = {
  url: string;
  title: string;
  intro: string;
  subject: string;
  band: string;
  subjects?: string[];
  levels?: string[];
  practiceTitle?: string;
  practiceCount?: number;
  hintCount?: number;
  kind: string;
  level: string;
};
const getEntries = (): Entry[] => {
  const lessons = allResources();
  return [
    ...lessons.map((r) => {
      const counts = practiceCounts(r.slug);
      return {
        ...r,
        ...counts,
        practiceTitle: counts.practiceCount
          ? practiceHeadings(r.slug, !!scaledGraph(r.slug)).questions
          : "",
        url: "/learn/" + r.slug,
        kind: "יחידת למידה",
        level: "",
      };
    }),
    ...worksheetEntries().map((w) => ({
      ...w,
      url: "/worksheets/" + w.slug,
      subject: w.subjects[0] ?? "",
      level: w.levels.join(" · "),
      kind: "דף עבודה",
    })),
    ...instruments.map((t) => ({
      url: "/tools/" + t.slug,
      title: t.title,
      intro: t.description,
      subject: t.group,
      kind: "מחשבון",
      band: t.group === "סטודנטים" ? "אקדמיה" : "",
      level: "",
    })),
    ...gameIndex.map(([slug, title, intro, subject]) => ({
      url: "/games/" + slug,
      title,
      intro,
      subject,
      kind: "משחק",
      band: "",
      level: "",
    })),
  ];
};
export async function LibrarySearch({
  filters,
}: {
  filters: Record<string, string>;
}) {
  const t = await getT();
  const entries = getEntries();
  const value = (key: string) =>
    typeof filters[key] === "string" ? filters[key].slice(0, 100) : "";
  const keys = ["band", "subject", "kind", "level"] as const;
  const labels = {
    band: t("גיל או שכבה"),
    subject: t("מקצוע"),
    kind: t("סוג הפעילות"),
    level: t("רמת התרגול"),
  };
  const q = value("q"),
    query = libraryQuery(q),
    terms = normalizeSearch(query.text).split(" ").filter(Boolean);
  const practiceOnly = value("kind") === "practice";
  const library = localePath(t.locale, "/learn");
  const questions = (n: number) => t("{n} שאלות").replace("{n}", formatNumber(n, t.locale));
  const list = entries.filter(
    (row) =>
      (!query.sheetsOnly || row.kind === "דף עבודה") &&
      matchesLearningBand(row.band, query.band) &&
      (!query.subject || (row.subjects ?? [row.subject]).includes(query.subject)) &&
      keys.every((key) =>
        key === "kind" && practiceOnly
          ? !!row.practiceCount
          : key === "band"
            ? matchesLearningBand(row.band, value(key))
            : !value(key) ||
              (key === "level" && row.levels
                ? row.levels.includes(value(key))
                : key === "subject" && row.subjects
                  ? row.subjects.includes(value(key))
                  : row[key] === value(key)),
      ) &&
      terms.every((term) =>
        normalizeSearch(
          [
            row.title,
            row.intro,
            row.practiceTitle,
            row.subjects?.join(" ") ?? row.subject,
            row.band,
            row.kind,
          ].join(" "),
        ).includes(term),
      ),
  );
  const { current, pages, items } = resultPage(list, filters.page);
  if (current > pages) notFound();
  const selection = Object.fromEntries(keys.map(key => [key, value(key)]));
  const withoutLevel = new URLSearchParams({ q, band: selection.band, subject: selection.subject, kind: "practice" });
  const pager = <ResultPages path="/learn" filters={{ q, ...selection }} current={current} pages={pages} />;
  return (
    <>
      <form action={library} className="library-filter">
        <label>
          {t("חיפוש")}
          <input
            id="catalog-search"
            name="q"
            defaultValue={q}
            placeholder={t("למשל חציון או רגשות")}
            maxLength={100}
          />
        </label>
        {keys.map((key) => (
          <label key={key}>
            {labels[key]}
            <select name={key} defaultValue={value(key)}>
              <option value="">{t("הכול")}</option>
              {key === "kind" && <option value="practice">{t("שיעורים עם תרגול")}</option>}
              {Array.from(
                new Set([
                  ...(key === "band" ? grades : []),
                  ...entries
                    .flatMap((e) =>
                      key === "subject"
                        ? (e.subjects ?? [e.subject])
                        : key === "level"
                          ? (e.levels ?? [e.level])
                          : [e[key]],
                    )
                    .filter(Boolean),
                ]),
              ).map((v) => (
                <option key={v} value={v}>
                  {key === "band" ? bandName(v, t, true) : t(v)}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button>{t("חיפוש")}</button>
      </form>
      {current === 1 && !q.trim() && !keys.some(key=>value(key)) && <>
        <Link className={styles.shortcut} href={library + "?kind=practice#results"} prefetch={false}>
          {t("שיעורים עם תרגול")} · {formatNumber(entries.filter(e => e.practiceCount).length, t.locale)}
        </Link>
        {t.locale === "he" && <StatisticsPath />}
        <nav className={pathStyles.path} id="shopping-practice" aria-labelledby="shopping-label">
          <strong id="shopping-label">{t("מתמטיקה בקניות לכיתות ז׳–ט׳")}</strong>
          <p>{t("שנו את גודל האריזה או את שיעור ההנחה ובדקו איך המחיר משתנה.")}</p>
          <Link prefetch={false} href="/learn/unit-price-best-buy">{t("איזו אריזה משתלמת לפי המחיר ליחידה?")}</Link>
          <Link prefetch={false} href="/learn/reverse-percentage-original-price">{t("מה היה המחיר לפני המבצע?")}</Link>
        </nav>
        <nav className={pathStyles.path} id="geometry-practice" aria-labelledby="geometry-label">
          <strong id="geometry-label">{t("שטח והיקף לכיתות ד׳–ו׳")}</strong>
          <Link prefetch={false} href="/learn/rectangle-fixed-perimeter">{t("איך משתנה השטח כשההיקף נשאר קבוע?")}</Link>
          <Link prefetch={false} href="/learn/picture-frame-area-subtract">{t("כמה קרטון נשאר אחרי חיתוך המסגרת?")}</Link>
        </nav>
      </>}
      <div id="results">
        {(q.trim() || keys.some((k) => value(k))) && (
          <p>
            {t("{n} תוצאות").replace("{n}", formatNumber(list.length, t.locale))} ·{" "}
            {practiceOnly && <>{questions(list.reduce((sum, row) => sum + (row.practiceCount ?? 0), 0))} ·{" "}</>}
            <Link href={library}>{t("איפוס המסננים")}</Link>
          </p>
        )}
        {pager}
      </div>
      {!list.length && (
        <p>
          {practiceOnly && value("level") ? (
            <Link className={styles.shortcut} href={library + "?" + withoutLevel + "#results"}>
              {t("הצגת שיעורים עם תרגול ללא סינון לפי רמה")}
            </Link>
          ) : t(
            "נסו להסיר את רמת הקושי או לחפש נושא קצר כמו ״מספרים״. רמת קושי מופיעה בדפים שעברו סיווג.",
          )}
        </p>
      )}
      <div className="resource-grid">
        {items.map((r) => (
          <Link prefetch={false} key={r.url} href={practiceOnly ? localePath(t.locale, r.url) + "#measurement-practice" : r.url}>
            <small>
              {[
                t(r.kind),
                t(r.subject),
                r.band && bandName(r.band, t),
                r.levels ? r.levels.map((l) => t(l)).join(" · ") : t(r.level),
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
            <strong>{isolateMath(r.title)}</strong>
            <p>{isolateMath(r.intro)}</p>
            {practiceOnly && (
              <span className={styles.count}>
                {questions(r.practiceCount ?? 0)}
                {!!r.hintCount && <> · {t("{n} רמזים").replace("{n}", formatNumber(r.hintCount, t.locale))}</>}
              </span>
            )}
          </Link>
        ))}
      </div>
      {pager}
    </>
  );
}
