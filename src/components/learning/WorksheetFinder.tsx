import { notFound } from "next/navigation";
import { resultPage } from "@/lib/learning/result-pages";
import { ResultPages } from "./ResultPages";
import { isolateMath } from "@/lib/learning/math-direction";
import { WorksheetPeek } from "./WorksheetPeek";
import Link from "next/link";
import { WorksheetAgeSubject } from "./WorksheetAgeSubject";
import { allResources } from "@/lib/learning/catalog";
import { grades, libraryQuery, matchesLearningBand } from "@/lib/learning/search";
import {
  worksheetEntries,
  worksheetOptions,
  worksheetSubjectsForBand,
  matchWorksheet,
  type Selection,
} from "@/lib/learning/worksheet-filters";
import { getT } from "@/lib/i18n/server";
import { bandLabel, gradeLabel } from "@/lib/i18n/grades";
import { GRADE_PAGES, gradePath } from "@/lib/learning/grade-pages";
import { arrowOf, NUMBER_LOCALE } from "@/lib/i18n/config";

export const gradeOneEnglish = "/worksheets/collections/grade-1/english";
export async function WorksheetFinder({ selection, page }: { selection: Selection; page?: string }) {
  const t = await getT();
  const arrow = arrowOf(t.locale);
  const nf = new Intl.NumberFormat(NUMBER_LOCALE[t.locale]);
  const entries = worksheetEntries(),
    options = worksheetOptions(entries);
  const lessons = allResources();
  const normalizeBand = (b: string) => {
    const bare = b.replace(/[׳״'"]/g, "");
    return grades.includes(bare) ? bare : b;
  };
  const band = normalizeBand(selection.band || "");
  const displayBands = [...new Set(options.bands.map(normalizeBand))];
  const subjectsByBand = Object.fromEntries(
    ["", ...displayBands].map((b) => [b, worksheetSubjectsForBand(entries, b, lessons)]),
  );
  const query = libraryQuery(selection.q || "");
  const results = entries.filter((w) =>
    matchesLearningBand(w.band, query.band) &&
    (!query.subject || w.subjects.includes(query.subject)) &&
    matchWorksheet(w, { ...selection, q: query.text }),
  );
  const { current, pages, items } = resultPage(results, page);
  if (current > pages) notFound();
  const pager = <ResultPages path="/worksheets" filters={selection} current={current} pages={pages} />;
  const active = Object.values(selection).some(Boolean);
  // Hebrew keeps its short grade form; Arabic and English name grades and bands in full.
  const bandName = (b: string) => {
    if (t.locale === "he") return grades.includes(b) ? "כיתה " + b : b;
    if (!b) return b;
    const bare = b.replace(/[׳״'"]/g, "");
    if (grades.includes(bare)) return gradeLabel(bare, t.locale);
    const named = bandLabel(b, t.locale);
    return named === b ? t(b) : named;
  };
  const labels: Record<string, string> = Object.fromEntries([
    ...displayBands.map((b) => [b, bandName(b)]),
    ...Object.values(subjectsByBand).flat().map((s) => [s, t(s)]),
  ]);
  return (
    <>
      <form
        className="sheet-finder"
        action="/worksheets"
        role="search"
        aria-label={t("התאמת דפי עבודה")}
      >
        <div className="finder-heading">
          <h1>{t("דפי עבודה להדפסה")}</h1>
          <p>
            {t("בחרו למי מיועד הדף ומה תרצו לתרגל. בכל תוצאה אפשר לפתוח דוגמה לפני ההדפסה.")}
          </p>
        </div>
        <div className="finder-fields">
          <WorksheetAgeSubject
            key={band + "|" + (selection.subject || "")}
            bands={displayBands}
            subjectsByBand={subjectsByBand}
            initialBand={displayBands.includes(band) ? band : ""}
            initialSubject={selection.subject || ""}
            labels={labels}
          />
          <label className="finder-level">
            {t("רמת התרגול")}
            <select name="level" defaultValue={selection.level}>
              <option value="">{t("כל הרמות")}</option>
              {options.levels.map((v) => <option key={v} value={v}>{t(v)}</option>)}
            </select>
          </label>
          <label className="finder-query">
            {t("מילות חיפוש")}
            <input
              name="q"
              id="catalog-search"
              maxLength={100}
              defaultValue={selection.q}
              placeholder={t("למשל הוראות או שברים")}
            />
          </label>
        </div>
        <div className="finder-buttons">
          <button>{t("הצגת דפי עבודה")} {arrow}</button>
          {active && <Link href="/worksheets">{t("ניקוי הבחירות")}</Link>}
        </div>
      </form>
      <aside className="sheet-collection">
        {(!band || band.startsWith("גן")) && <Link href="/coloring">{t("דפי צביעה לגן")} {arrow}</Link>}
        {(!band || band === "א") && <Link href={"/worksheets?band="+encodeURIComponent("א")+"&subject="+encodeURIComponent("חשבון")}>{t("חשבון לכיתה א׳ · תרגילים עם מספרים")} {arrow}</Link>}
        <Link href={gradeOneEnglish}>
          {t("אנגלית לכיתה א׳ · עשרה דפים שאפשר להתחיל איתם")} {arrow}
        </Link>
      </aside>
      {!active && t.locale === "he" && (
        <nav className="grade-links" aria-label={t("דפי עבודה לפי כיתה")}>
          {GRADE_PAGES.map((g) => (
            <Link key={g.slug} href={gradePath(g)}>
              דפי עבודה {g.name}
            </Link>
          ))}
          <Link href="/hanukkah">{t("דפי עבודה לחנוכה")}</Link>
        </nav>
      )}
      <div id="results">
        <h2 className="finder-results" id="worksheet-results">
          <span>{nf.format(results.length)}</span> {t("דפי עבודה")}
        </h2>
        <p>
          {[
            bandName(selection.band || "") || t("כל הגילים"),
            selection.subject ? t(selection.subject) : t("כל המקצועות"),
            selection.level ? t(selection.level) : t("כל הרמות"),
            selection.q,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {pager}
      </div>
      {!results.length && (
        <p>{t("עדיין אין דף שמתאים לבחירה הזאת. אפשר לשנות מסנן אחד ולהציג שוב.")}</p>
      )}
      <div className="resource-grid">
        {items.map((w) => (
          <div className="worksheet-result" key={w.slug}>
          <Link
            prefetch={false}
            data-worksheet={w.slug}
            href={
              "/worksheets/" +
              w.slug +
              (selection.level && w.levels.length > 1
                ? "#stage-" + (w.levels.indexOf(selection.level) + 1)
                : "")
            }
          >
            <small>
              {bandName(w.band)} · {t(w.subjects[0])}
            </small>
            <strong>{isolateMath(w.title)}</strong>
            <p>{isolateMath(w.intro)}</p>
            <span className="worksheet-card-sample"><span dir="ltr" className="worksheet-mini-brand">KitaAlef</span><span>{isolateMath(w.sample)}</span></span>
            <small>
              {w.levels.length > 1 ? t("ארבע רמות תרגול") : t(w.levels[0])}
            </small>
          </Link>
          <WorksheetPeek slug={w.slug} title={w.title} />
          </div>
        ))}
      </div>
      {pager}
      <Link href="/learn">{t("לשיעורים ולפעילויות נוספות")} {arrow}</Link>
    </>
  );
}
