import { RussianPlay } from "./RussianPlay";
import { russianPlay } from "@/lib/learning/preschool-ru";
import { findTeachingSource } from "@/lib/learning/teaching-source";
import { LessonTutors } from "@/components/tutors/LessonTutors";
import { PriceSteps } from "@/components/learning/PriceSteps";
import { MosaicLab } from "@/components/learning/MosaicLab";
import { SlopeLab } from "@/components/learning/SlopeLab";
import { LineLab } from "@/components/learning/LineLab";
import { ScaleLab } from "@/components/learning/ScaleLab";
import { scaleShape } from "@/lib/learning/scale-model";
import { GraphBuilder } from "./GraphBuilder";
import { CompareRectangles } from "./CompareRectangles";
import { ExchangeLab } from "./ExchangeLab";
import { ShareLab } from "./ShareLab";
import { GroupLab } from "./GroupLab";
import { ChangeLab } from "./ChangeLab";
import { MinuteLab } from "./MinuteLab";
import { PairLab } from "./PairLab";
import { EqualRows } from "./EqualRows";
import { JumpLine } from "./JumpLine";
import { PracticeList } from "./PracticeList";
import { TreeDiary } from "./TreeDiary";
import { MedianLab } from "./MedianLab";
import { LoopTrace } from "./LoopTrace";
import { FairBudget } from "./FairBudget";
import { NoticeLab } from "./NoticeLab";
import { PracticeBank } from "./PracticeBank";
import { lessonBank } from "@/lib/learning/practice-bank";
import { BinarySteps } from "@/components/learning/BinarySteps";
import { GroupStatistics } from "@/components/learning/GroupStatistics";
import { RatioLab } from "@/components/learning/RatioLab";
import { PrimeLab } from "@/components/learning/PrimeLab";
import { DivisionLab } from "@/components/learning/DivisionLab";
import { PlaceValueLab } from "@/components/learning/PlaceValueLab";
import { DecimalGrids } from "@/components/learning/DecimalGrids";
import { FractionStrips } from "@/components/learning/FractionStrips";
import { FractionGroups } from "@/components/learning/FractionGroups";
import { FractionLines } from "@/components/learning/FractionLines";
import { TimeIntervals } from "@/components/learning/TimeIntervals";
import { MeasureLab } from "@/components/learning/MeasureLab";
import { LengthExplorer } from "@/components/learning/LengthExplorer";
import { ArabicClock } from "@/components/learning/ArabicClock";
import { ClockReading } from "@/components/learning/ClockReading";
import { scaledGraph } from "@/lib/learning/scaled-graphs";
import { ScaledGraph } from "@/components/learning/ScaledGraph";
import { PerimeterModel } from "@/components/learning/PerimeterModel";
import { AreaModel } from "@/components/learning/AreaModel";
import { practicePrompts, practiceHeadings, isMiddlePractice } from "@/lib/learning/measurement-practice";
import { measurementRevisions } from "@/lib/learning/measurement-revisions";
import { englishExplanations } from "@/lib/learning/english-explanations";
import { practiceLabels } from "@/components/learning/english-practice-labels";
import { EnglishExample } from "@/components/learning/EnglishExample";
import applied from "@/lib/learning/applied-computing.json";
import computational from "@/lib/learning/computational-examples.json";
import upperMath from "@/lib/learning/upper-math-examples.json";
import primaryMath from "@/lib/learning/primary-math-examples.json";
import { explanations } from "@/lib/learning/explanations";
import { isolateMath } from "@/lib/learning/math-direction";
import { JoinStrip } from "@/components/learning/JoinStrip";
import { PrintPreview } from "@/components/learning/PrintPreview";
import { DataCitation } from "@/components/learning/DataCitation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { instruments } from "@/lib/learning/tool-catalog";
import { SpreadLab } from "@/components/learning/SpreadLab";
import { FrequencyLab } from "@/components/learning/FrequencyLab";
import { RectangleLab } from "@/components/learning/RectangleLab";
import { PriceLab } from "@/components/learning/PriceLab";
import { MoneyLab } from "@/components/learning/MoneyLab";
import { ImageSizeLab } from "@/components/learning/ImageSizeLab";
import { StatisticsPath } from "@/components/learning/StatisticsPath";
import { SampleLab } from "@/components/learning/SampleLab";
import { PercentLab } from "@/components/learning/PercentLab";
import { FrequencyTable } from "@/components/learning/FrequencyTable";
import { UnionLab } from "@/components/learning/UnionLab";
import { ChanceLab } from "@/components/learning/ChanceLab";
import { SearchCards } from "@/components/learning/SearchCards";
import { SortingLab } from "@/components/learning/SortingLab";
import { lessonNeighbours } from "@/lib/learning/lesson-neighbours";
import { actions, allResources, findResource } from "@/lib/learning/catalog";
import { publicMetadata, SITE } from "@/lib/public-site";
import { lessonBreadcrumbs, lessonDescription, lessonTitle } from "@/lib/learning/lesson-seo";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { prisma } from "@/lib/db";
import { getT, translatorFor } from "@/lib/i18n/server";
import { bandLabel } from "@/lib/i18n/grades";
import { arrowOf, contentAttrs, localePath, OG_LOCALE } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const r = findResource((await params).slug);
  if (!r) notFound();
  const lang = r.lang ?? "he";
  const meta = publicMetadata(
    "/learn/" + r.slug,
    lessonTitle(r, r.lang ? translatorFor(r.lang)(r.subject) : r.subject, lang),
    lessonDescription(r, lang),
  );
  return r.lang ? { ...meta, openGraph: { ...meta.openGraph, locale: OG_LOCALE[r.lang] } } : meta;
}
export default async function ResourcePage({ params }: Props) {
  const r = findResource((await params).slug);
  if (!r) notFound();
  // Labels follow the lesson's own language (Arabic, Russian), else the reader's language.
  const t = r.lang ? translatorFor(r.lang) : await getT();
  const arrow = arrowOf(t.locale);
  const shape = scaleShape(r.slug);
  const graph = scaledGraph(r.slug);
  const tenBridge = ["make-ten-bridge-addition", "subtract-down-through-ten"].includes(r.slug);
  const jumpLine = ["number-line-hops-to-twenty", "skip-count-by-fives-ones-digit"].includes(r.slug);
  const equalRows = ["near-doubles-add-one", "equals-sign-both-sides"].includes(r.slug);
  const pairs = r.slug === "even-odd-pairs" || r.slug === "odd-plus-odd-makes-even";
  const minutes = r.slug === "elapsed-minutes-within-hour" || r.slug === "minutes-to-next-hour";
  const payment = r.slug === "change-from-twenty-shekels" ? 20 : r.slug === "change-from-fifty-count-up" ? 50 : null;
  const grouped = r.slug === "equal-groups-times-story" || r.slug === "division-question-units";
  const sharing = r.slug === "half-quarter-equal-pieces" ? "parts"
    : r.slug === "unit-fractions-bigger-denominator" ? "compare" : r.slug === "fair-share" ? "share" : null;
  const exchange = r.slug === "three-digit-place-value-zero" ? "place"
    : r.slug === "column-addition-carry-ten" ? "add"
    : r.slug === "subtraction-borrow-across-zero" ? "subtract" : null;
  const rectangle = r.slug === "grade-three-mosaic-area" ? "area"
    : r.slug === "grade-three-ribbon-perimeter" ? "border"
    : r.slug === "grade-three-missing-side" ? "side" : null;
  const curriculumYear = exchange ? 3 : sharing ? ({ parts: 1, compare: 3, share: 2 })[sharing]
    : grouped ? (r.slug === "equal-groups-times-story" ? 2 : 3)
    : payment ? (payment === 20 ? 2 : 3)
    : minutes ? (r.slug === "elapsed-minutes-within-hour" ? 2 : 3)
    : pairs ? (r.slug === "even-odd-pairs" ? 1 : 2)
    : tenBridge || jumpLine || equalRows ? 1 : ["א", "ב", "ג", "ד", "ה", "ו"].indexOf(r.band.replace(/׳$/, "")) + 1;
  const practice = practicePrompts(r.slug);
  const bank = lessonBank(r.slug);
  // Preserve the indices of previously served questions and start this lesson with its own skill.
  const focusedStart = bank.items.findIndex(item => item.family === "weighted-grades" || item.family === "rate-change");
  const rates = bank.items[focusedStart]?.family === "rate-change";
  const firstIndex = Math.max(0, focusedStart);
  const explanation=explanations[r.slug];
  const englishExample = Object.hasOwn(englishExplanations, r.slug) ? englishExplanations[r.slug] : null;
  const relatedCalculator = instruments.find(tool => tool.lesson?.[0] === r.slug);
  const neighbours = lessonNeighbours(r, allResources());
  const rounds = russianPlay[r.slug];
  const earlyMathSource = rounds && findTeachingSource(r.slug);
  const lessonSource = ["english-notice-inference", "class-fair-budget", "loop-counter-and-value", "replace-or-add-median", "tree-season-clues", "festival-month-messengers"].includes(r.slug) ? findTeachingSource(r.slug) : earlyMathSource;
  const relatedSheets = allWorksheets().filter((w) => w.topic === r.slug);
  const ratings = await prisma.learningItem.aggregate({
    where: { slug: r.slug, rating: { not: null } },
    _avg: { rating: true },
    _count: { rating: true },
  });
  const revised = measurementRevisions["/learn/" + r.slug];
  const schema = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: r.title,
    description: r.intro,
    inLanguage: r.lang ?? "he",
    educationalLevel: r.band,
    teaches: r.subject,
    learningResourceType: "lesson",
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: "KitaAlef", url: SITE },
    ...(revised ? { dateModified: revised } : {}),
    ...(lessonSource ? { citation: lessonSource.url } : {}),
    ...(r.sourceGuide
      ? { isBasedOn: SITE + "/magazine/" + r.sourceGuide.slug }
      : {}),
    url: SITE + "/learn/" + r.slug,
  };
  return (
    <SiteFrame>
      <article className="library resource-page" {...contentAttrs(r.lang)}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(lessonBreadcrumbs(SITE, r.slug, r.title, t("בית"), t("ספריית הלמידה"))),
          }}
        />
        <nav aria-label={t("נתיב ניווט")}>
          <Link href={localePath(r.lang ?? "he", "/")}>{t("בית")}</Link> / <Link href={localePath(r.lang ?? "he", "/learn")}>{t("ספריית הלמידה")}</Link>
        </nav>
        <p>
          {bandLabel(r.band, t.locale)} · {t(r.subject)}
        </p>
        <h1>{isolateMath(r.title)}</h1>
        <p>{isolateMath(r.intro)}</p>
        {r.slug === "ar-24-hour-clock-afternoon" && (
          <>
            {relatedSheets.length > 0 && <p><a href="#lesson-sheets">انتقل إلى أوراق العمل للطباعة</a></p>}
            <ArabicClock />
          </>
        )}
        {(Object.hasOwn(primaryMath, r.slug) || Object.hasOwn(upperMath, r.slug) || Object.hasOwn(computational, r.slug) || Object.hasOwn(applied, r.slug)) && <p><a href="#worked-explanation">לדוגמה פתורה בשלושה שלבים</a></p>}
        {englishExample && <p><a href="#worked-explanation">{practiceLabels[englishExample.lang ?? "he"].jump}</a></p>}
        {rounds && <RussianPlay rounds={rounds} />}
        <PrintPreview item={r.slug} title={r.title} lang={r.lang} />
        <ResourceActions
          slug={r.slug}
          title={r.title}
          lang={r.lang}
          available={actions.filter(
            (a) =>
              a !== "play" &&
              a !== "account" &&
              (a !== "calculate" || r.slug === "weighted-grade"),
          )}
        />
        {r.method && (
          <section>
            <h2>{t("דרך עבודה")}</h2>
            {r.method.split("\n\n").map((step, index) => <p key={index}>{isolateMath(step)}</p>)}
          </section>
        )}
        <section id="example" className="resource-preview">
          <h2>{t("דוגמה מתוך הפעילות")}</h2>
          <p>{isolateMath(r.example)}</p>
        </section>
        {(r.slug === "fraction-benchmark" || r.slug === "equivalent-fractions-number-line") && (
          <FractionLines key={r.slug} compare={r.slug === "fraction-benchmark"} />
        )}
        {(r.slug === "whole-from-unit-fraction" || r.slug === "fraction-of-a-set-counters") && (
          <FractionGroups key={r.slug} inverse={r.slug === "whole-from-unit-fraction"} />
        )}
        {(r.slug === "add-fractions-unlike-denominators" || r.slug === "mixed-number-improper-fraction") && (
          <FractionStrips key={r.slug} sum={r.slug === "add-fractions-unlike-denominators"} />
        )}
        {(r.slug === "decimal-comparison" || r.slug === "decimal-place-workshop") && (
          <DecimalGrids key={r.slug} add={r.slug === "decimal-place-workshop"} />
        )}
        {(r.slug === "rounding-estimate-sum" || r.slug === "decimal-times-ten-hundred-thousand") && (
          <PlaceValueLab key={r.slug} round={r.slug === "rounding-estimate-sum"} />
        )}
        {(r.slug === "fair-division-remainders" || r.slug === "long-division-with-remainder") && (
          <DivisionLab key={r.slug} long={r.slug === "long-division-with-remainder"} />
        )}
        {(r.slug === "sieve-primes-to-fifty" || r.slug === "prime-factor-tree") && (
          <PrimeLab key={r.slug} sieve={r.slug === "sieve-primes-to-fifty"} />
        )}
        {(r.slug === "reduced-ratio" || r.slug === "aspect-fit") && (
          <RatioLab key={r.slug} image={r.slug === "aspect-fit"} />
        )}
        {(r.slug === "rectangle-fixed-perimeter" || r.slug === "picture-frame-area-subtract") && (
          <RectangleLab key={r.slug} frame={r.slug === "picture-frame-area-subtract"} />
        )}
        {(r.slug === "unit-price-best-buy" || r.slug === "reverse-percentage-original-price") && (
          <PriceLab key={r.slug} unit={r.slug === "unit-price-best-buy"} />
        )}
        {(r.slug === "pocket-money-savings-goal" || r.slug === "needs-versus-wants") && (
          <MoneyLab key={r.slug} saving={r.slug === "pocket-money-savings-goal"} />
        )}
        {(r.slug === "pixel-density-print-size" || r.slug === "lossy-vs-lossless-files") && (
          <ImageSizeLab key={r.slug} print={r.slug === "pixel-density-print-size"} />
        )}
        {(r.slug === "mean-from-frequency-table" || r.slug === "median-from-frequency-table" || r.slug === "simple-random-sample-lottery") && (
          <FrequencyLab key={r.slug} mode={r.slug} />
        )}
        {(r.slug === "mean-absolute-distance" || r.slug === "compare-means-by-spread") && (
          <SpreadLab key={r.slug} compare={r.slug === "compare-means-by-spread"} />
        )}
        {(r.slug === "sample-count-projection" || r.slug === "repeated-sample-range") && (
          <SampleLab key={r.slug} repeated={r.slug === "repeated-sample-range"} />
        )}
        {(r.slug === "percent-error-reference" || r.slug === "uptime-percent") && (
          <PercentLab key={r.slug} uptime={r.slug === "uptime-percent"} />
        )}
        {(r.slug === "two-way-table-denominator" || r.slug === "table-event-independence") && (
          <FrequencyTable key={r.slug} independence={r.slug === "table-event-independence"} />
        )}
        {(r.slug === "set-union-unique-visitors" || r.slug === "set-union-probability") && (
          <UnionLab key={r.slug} probability={r.slug === "set-union-probability"} />
        )}
        {(r.slug === "order-of-discounts" || r.slug === "percent-up-then-down") && (
          <PriceSteps key={r.slug} increase={r.slug === "percent-up-then-down"} />
        )}
        {(r.slug === "rectangle-pushed-parallelogram-area" || r.slug === "grid-triangle-enclosing-rectangle") && (
          <MosaicLab key={r.slug} triangle={r.slug === "grid-triangle-enclosing-rectangle"} />
        )}
        {(r.slug === "slope-rate-of-change" || r.slug === "perpendicular-slopes-negative-reciprocal") && (
          <SlopeLab key={r.slug} perpendicular={r.slug === "perpendicular-slopes-negative-reciprocal"} />
        )}
        {(r.slug === "two-equations-substitution" || r.slug === "two-equations-elimination") && (
          <LineLab key={r.slug} elimination={r.slug === "two-equations-elimination"} />
        )}
        {(r.slug === "independent-events-at-least-one" || r.slug === "binomial-probability-exactly-k") && (
          <ChanceLab key={r.slug} exact={r.slug === "binomial-probability-exactly-k"} />
        )}
        {(r.slug === "linear-search-worst-case" || r.slug === "binary-search-interval") && (
          <SearchCards key={r.slug} mode={r.slug === "binary-search-interval" ? "binary" : "linear"} />
        )}
        {(r.slug === "bubble-sort-comparisons-count" || r.slug === "selection-sort-swaps") && (
          <SortingLab key={r.slug} selection={r.slug === "selection-sort-swaps"} />
        )}
        {(r.slug === "decimal-to-binary" || r.slug === "binary-add-carry") && (
          <BinarySteps key={r.slug} add={r.slug === "binary-add-carry"} />
        )}
        {(r.slug === "population-merge" || r.slug === "cumulative-bands") && (
          <GroupStatistics key={r.slug} cumulative={r.slug === "cumulative-bands"} />
        )}
        <AreaModel slug={r.slug} />
        <ClockReading slug={r.slug} />
        {(r.slug === "clock-midnight" || r.slug === "hourglass-events") && (
          <TimeIntervals key={r.slug} night={r.slug === "clock-midnight"} />
        )}
        {(r.slug === "mass-without-container" || r.slug === "graduated-jug-intervals") && (
          <MeasureLab key={r.slug} jug={r.slug === "graduated-jug-intervals"} />
        )}
        {(r.slug === "grade-one-repeat-a-length-unit" || r.slug === "offset-ruler-length") && (
          <LengthExplorer key={r.slug} ruler={r.slug === "offset-ruler-length"} />
        )}
        <PerimeterModel slug={r.slug} />
        {graph && <ScaledGraph graph={graph} />}
        <p>{t("קובץ ה־PDF נועד להדפסה על דף A4 וכולל עמוד הנחיות.")}</p>
        {ratings._count.rating > 0 && (
          <p>
            {t("דירוג הקוראים")} · {ratings._avg.rating?.toFixed(1)} {t("מתוך 5")} ({ratings._count.rating})
          </p>
        )}
        {r.slug === "festival-month-messengers" && (
          <p><Link href="/worksheets/grades/9/holidays">לכל דפי העבודה בחגים ומועדים לכיתה ט׳</Link></p>
        )}
        {r.slug === "tree-season-clues" && <TreeDiary />}
        {r.slug === "plant-roots-hold-and-drink" && <p><Link href="/learn/tree-season-clues">עץ נשיר או ירוק עד? השוו את העלים בעונות השנה</Link></p>}
        {r.slug === "replace-or-add-median" && <MedianLab />}
        {r.slug === "mean-vs-median-skew" && <p><Link href="/learn/replace-or-add-median">מה קורה לחציון כשמוסיפים מדידה במקום לתקן אותה?</Link></p>}
        {r.slug === "loop-counter-and-value" && <LoopTrace />}
        {r.slug === "off-by-one-loop-trace" && <p><Link href="/learn/loop-counter-and-value">תרגול בטבלת מעקב – מה ההבדל בין מונה הלולאה לניקוד?</Link></p>}
        {r.slug === "class-fair-budget" && <FairBudget />}
        {r.slug === "class-fair-budget" && <p><Link href="/learn/shekels-agorot-change">לתרגול נוסף בחישוב עודף בשקלים ובאגורות</Link></p>}
        {r.slug === "shekels-agorot-change" && <p><Link href="/learn/class-fair-budget">כמה נשאר לקניית כרטיסים ביריד הכיתה?</Link></p>}
        {r.slug === "english-notice-inference" && <NoticeLab />}
        {r.pitfall && (
          <section>
            <h2>{t("נקודה לבדיקה")}</h2>
            <p>{isolateMath(r.pitfall)}</p>
          </section>
        )}
        {englishExample ? <EnglishExample example={englishExample} /> : explanation && <section id="worked-explanation" className="resource-preview"><h2>{isolateMath(explanation.title)}</h2><p>{isolateMath(explanation.problem)}</p><ol>{explanation.steps.map(step=><li key={step}>{isolateMath(step)}</li>)}</ol><h3>{t("בדיקה עצמית")}</h3><p>{isolateMath(explanation.check)}</p></section>}
        {graph && <GraphBuilder kind={graph.kind} key={r.slug} />}
        {rectangle && <CompareRectangles key={r.slug} mode={rectangle} />}
        {exchange && <ExchangeLab key={r.slug} mode={exchange} />}
        {sharing && <ShareLab key={r.slug} mode={sharing} />}
        {grouped && <GroupLab key={r.slug} divide={r.slug === "division-question-units"} />}
        {payment && <ChangeLab key={r.slug} payment={payment} />}
        {minutes && <MinuteLab key={r.slug} until={r.slug === "minutes-to-next-hour"} />}
        {pairs && <PairLab key={r.slug} combine={r.slug === "odd-plus-odd-makes-even"} />}
        {equalRows && <EqualRows key={r.slug} doubles={r.slug === "near-doubles-add-one"} />}
        {jumpLine && <JumpLine key={r.slug} byFive={r.slug === "skip-count-by-fives-ones-digit"} />}
        {shape && <ScaleLab key={shape} shape={shape} />}
        {practice.length > 0 && (
          <section id="measurement-practice" lang="he" dir="rtl">
            <h2>{practiceHeadings(r.slug, !!graph).questions}</h2>
            <p>פתרו כל שאלה וציינו מה מייצג המספר שקיבלתם. הפתרונות המנומקים נמצאים בסוף קובץ השיעור.</p>
            {tenBridge && <p><Link href="/games/ten-bus">משחק אוטובוס העשר · ממלאים שתי שורות של חמישה מושבים</Link></p>}
            <PracticeList key={r.slug} questions={practice} />
            {isMiddlePractice(r.slug) && (
              <p><a href="https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#key-stage-3">
                מקור להתאמת המיומנויות לגיל · תוכנית המתמטיקה באנגליה לחטיבת הביניים
              </a></p>
            )}
            {r.slug === "degrees-minutes-seconds-map" && (
              <p><a href="https://physics.nist.gov/cuu/Units/outside.html">
                המרת מעלות, דקות ושניות זווית · טבלת היחידות של NIST
              </a></p>
            )}
            {r.slug === "ean-thirteen-check-digit" && (
              <p><a href="https://ref.gs1.org/standards/genspecs/#page=544">
                חישוב ספרת ביקורת · תקן GS1, מהדורה 26, סעיף 7.9.1 (PDF)
              </a></p>
            )}
            {r.slug === "israeli-coins-make-amount" && (
              <p><a href="https://www.boi.org.il/roles/coins/">מטבעות השקל החדש שבמחזור · בנק ישראל</a></p>
            )}
            {"hint" in practice[0] && r.slug === "same-numerator-compare" && (
              <p><a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=30">
                מקור להשוואת שברים · תקני המתמטיקה בארה״ב לכיתה ד׳ (PDF, עמוד 30)
              </a></p>
            )}
            {graph && (
              <p><a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=25">
                בניית תרשימים וקריאתם · תקני המתמטיקה בארה״ב לכיתה ג׳ (עמוד 25)
              </a></p>
            )}
            {rectangle && (
              <p><a href="https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf#page=25">
                מדידת שטח והיקף · תקני המתמטיקה בארה״ב לכיתה ג׳ (עמוד 25)
              </a></p>
            )}
            {"hint" in practice[0] && r.slug !== "same-numerator-compare" && !rectangle && curriculumYear > 0 && (
              <p><a href={`https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-${curriculumYear}-programme-of-study`}>
                מקור להתאמת המיומנויות לגיל · תוכנית המתמטיקה באנגליה
              </a></p>
            )}
          </section>
        )}
        {bank.items.length > 0 && (
          <section id="practice-bank" lang="he" dir="rtl" aria-labelledby="practice-bank-title">
            <h2 id="practice-bank-title">תרגול נוסף עם פתרון מלא</h2>
            <p>
              {bank.items.length.toLocaleString("he-IL")} תרגילים בנושאים: {bank.skills.join(", ")}. כתבו תשובה ולחצו על בדיקה.
              אחרי הבדיקה יופיעו התשובה והפתרון המנומק, ואפשר לעבור לתרגיל אחר.
            </p>
            {rates ? <p>
              התחילו ב־{bank.items.length - focusedStart} תרגילים על שיעורים משתנים. בדקו איזו יחידה מבקשים.
              להפרש בנקודות אחוז מחסרים את השיעורים. לשינוי יחסי מחלקים את ההפרש בשיעור ההתחלתי ומכפילים ב־100.
              כתבו מספר בלבד. בשאלות על נקודות אחוז אין להוסיף סימן אחוז.
            </p> : focusedStart >= 0 && <p>
              התחילו ב־{bank.items.length - focusedStart} תרגילי שקלול. לפני החישוב בדקו מה המשקל של כל ציון.
              אם מחברים שתי קבוצות, המשקל של כל ממוצע הוא מספר המשתתפים בקבוצה.
              אפשר לעבור גם לתרגילי ממוצע רגיל ולהשוות בין השיטות.
            </p>}
            <PracticeBank slug={r.slug} total={bank.items.length}
              focusedStart={focusedStart} rates={rates}
              first={{ index: firstIndex, skill: bank.items[firstIndex].skill, prompt: bank.items[firstIndex].prompt }} />
          </section>
        )}
        {relatedCalculator && <p><Link href={"/tools/"+relatedCalculator.slug}>{relatedCalculator.title} ←</Link></p>}
        {r.slug === "volume-displacement" && <p><Link href="/learn/floating-solid-with-sinker">איך מודדים חפץ שנשאר על פני המים?</Link></p>}
        {r.slug === "floating-solid-with-sinker" && <p><Link href="/learn/floating-boat-payload">לניסוי המשך: כמה מטען תישא סירת דגם?</Link></p>}
        {!earlyMathSource && <DataCitation slug={r.slug} lang={r.lang} />}
        {r.slug === "memory-board-evidence" && (
          <p>
            <Link href="/games/garden-memory-pairs">
              לשחק בזוגות בלוח הזיכרון של הגן
            </Link>
          </p>
        )}
        {r.slug === "analogy-direction-test" && (
          <p>
            <a href="https://www.nite.org.il/news/notice-081026/">
              מידע רשמי ממאל״ו על מתכונת הבחינה החל מחורף 2026
            </a>
          </p>
        )}
        {r.sourceGuide && (
          <p>
            {t("למדריך ההוראה הקשור")} ·{" "}
            <Link href={"/magazine/" + r.sourceGuide.slug}>
              {r.sourceGuide.title}
            </Link>
          </p>
        )}
        {earlyMathSource && (
          <section>
            <h2>Для взрослых</h2>
            <p>{earlyMathSource.scope} <a href={earlyMathSource.url} hrefLang="en">{earlyMathSource.title} (PDF, на английском)</a></p>
            <Link href="/ru/russian#preschool">Все занятия для дошкольников на русском языке</Link>
          </section>
        )}
        {relatedSheets.length > 0 && (
          <section id="lesson-sheets">
            <h2>{t("תרגול על דף")}</h2>
            <ul>
              {relatedSheets.map((w) => (
                <li key={w.slug}>
                  <Link href={"/worksheets/" + w.slug}>{isolateMath(w.title)}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <JoinStrip kind="lesson" />
        <LessonTutors lesson={r} t={t} />
        {t.locale === "he" && <StatisticsPath current={r.slug} />}
        {neighbours.length > 0 && (
          <section className="lesson-neighbours" aria-labelledby="more-lessons">
            <h2 id="more-lessons">{t("עוד פעילויות בתחום")} {t(r.subject)} · {bandLabel(r.band, t.locale)}</h2>
            <ul>
              {neighbours.map(lesson => (
                <li key={lesson.slug}>
                  <Link prefetch={false} href={"/learn/" + lesson.slug}>
                    <bdi>{isolateMath(lesson.title)}</bdi><span aria-hidden="true">{arrow}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p>
          <Link href={localePath(r.lang ?? "he", "/learn") + "?subject=" + encodeURIComponent(r.subject)}>
            {t("עוד פעילויות בתחום")} {t(r.subject)} {arrow}
          </Link>
        </p>
      </article>
    </SiteFrame>
  );
}
