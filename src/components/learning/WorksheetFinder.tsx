import { isolateMath } from "@/lib/learning/math-direction";
import { WorksheetPeek } from "./WorksheetPeek";
import Link from "next/link";
import { WorksheetAgeSubject } from "./WorksheetAgeSubject";
import { allResources } from "@/lib/learning/catalog";
import { grades } from "@/lib/learning/search";
import {
  worksheetEntries,
  worksheetOptions,
  worksheetSubjectsForBand,
  matchWorksheet,
  type Selection,
} from "@/lib/learning/worksheet-filters";

export const gradeOneEnglish = "/worksheets/collections/grade-1/english";
export function WorksheetFinder({ selection }: { selection: Selection }) {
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
  const results = entries.filter((w) => matchWorksheet(w, selection));
  const active = Object.values(selection).some(Boolean);
  const bandName = (b: string) => (grades.includes(b) ? "כיתה " + b : b);
  return (
    <>
      <form
        className="sheet-finder"
        action="/worksheets"
        role="search"
        aria-label="התאמת דפי עבודה"
      >
        <div className="finder-heading">
          <h1>דפי עבודה להדפסה</h1>
          <p>
            בחרו למי מיועד הדף ומה תרצו לתרגל. בכל תוצאה אפשר לפתוח דוגמה לפני
            ההדפסה.
          </p>
        </div>
        <div className="finder-fields">
          <WorksheetAgeSubject
            key={band + "|" + (selection.subject || "")}
            bands={displayBands}
            subjectsByBand={subjectsByBand}
            initialBand={displayBands.includes(band) ? band : ""}
            initialSubject={selection.subject || ""}
          />
          <label className="finder-level">
            רמת התרגול
            <select name="level" defaultValue={selection.level}>
              <option value="">כל הרמות</option>
              {options.levels.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <label className="finder-query">
            מילות חיפוש
            <input
              name="q"
              id="catalog-search"
              maxLength={100}
              defaultValue={selection.q}
              placeholder="למשל הוראות או שברים"
            />
          </label>
        </div>
        <div className="finder-buttons">
          <button>הצגת דפי עבודה ←</button>
          {active && <Link href="/worksheets">ניקוי הבחירות</Link>}
        </div>
      </form>
      <aside className="sheet-collection">
        {(!band || band.startsWith("גן")) && <Link href="/coloring">דפי צביעה לגן ←</Link>}
        {(!band || band === "א") && <Link href={"/worksheets?band="+encodeURIComponent("א")+"&subject="+encodeURIComponent("חשבון")}>חשבון לכיתה א׳ · תרגילים עם מספרים ←</Link>}
        <Link href={gradeOneEnglish}>
          אנגלית לכיתה א׳ · עשרה דפים שאפשר להתחיל איתם ←
        </Link>
      </aside>
      <h2 className="finder-results" id="worksheet-results">
        <span>{results.length.toLocaleString("he-IL")}</span> דפי עבודה
      </h2>
      <p>
        {[
          bandName(selection.band || "") || "כל הגילים",
          selection.subject || "כל המקצועות",
          selection.level || "כל הרמות",
          selection.q,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {!results.length && (
        <p>עדיין אין דף שמתאים לבחירה הזאת. אפשר לשנות מסנן אחד ולהציג שוב.</p>
      )}
      <div className="resource-grid">
        {results.map((w) => (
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
              {bandName(w.band)} · {w.subjects[0]}
            </small>
            <strong>{w.title}</strong>
            <p>{w.intro}</p>
            <span className="worksheet-card-sample"><span dir="ltr" className="worksheet-mini-brand">KitaAlef</span><span>{isolateMath(w.sample)}</span></span>
            <small>
              {w.levels.length > 1 ? "ארבע רמות תרגול" : w.levels[0]}
            </small>
          </Link>
          <WorksheetPeek slug={w.slug} title={w.title} />
          </div>
        ))}
      </div>
      <Link href="/learn">לשיעורים ולפעילויות נוספות ←</Link>
    </>
  );
}
