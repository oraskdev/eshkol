import mosaicChecks from "../../../content/completion/mosaic-practice-answers.json";
import slopeChecks from "../../../content/completion/slope-practice-answers.json";
import systemsChecks from "../../../content/completion/systems-practice-answers.json";
import middleChecks from "../../../content/completion/middle-practice-answers.json";
import geometryChecks from "../../../content/completion/geometry-practice-answers.json";
import priceChecks from "../../../content/completion/price-practice-answers.json";
import moneyChecks from "../../../content/completion/money-practice-answers.json";
import imagingChecks from "../../../content/completion/imaging-practice-answers.json";
import frequencyChecks from "../../../content/completion/frequency-practice-answers.json";
import spreadChecks from "../../../content/completion/spread-practice-answers.json";
import sampleChecks from "../../../content/completion/sample-practice-answers.json";
import percentageChecks from "../../../content/completion/percent-lab-practice-answers.json";
import tableChecks from "../../../content/completion/two-way-practice-answers.json";
import unionChecks from "../../../content/completion/union-practice-answers.json";
import sortingChecks from "../../../content/completion/sorting-practice-answers.json";
import chanceChecks from "../../../content/completion/chance-practice-answers.json";
import searchChecks from "../../../content/completion/search-practice-answers.json";
import binaryChecks from "../../../content/completion/binary-practice-answers.json";
import groupChecks from "../../../content/completion/group-statistics-practice-answers.json";
import ratioChecks from "../../../content/completion/ratio-practice-answers.json";
import primeChecks from "../../../content/completion/prime-practice-answers.json";
import divisionChecks from "../../../content/completion/division-practice-answers.json";
import placeChecks from "../../../content/completion/place-practice-answers.json";
import decimalChecks from "../../../content/completion/decimal-practice-answers.json";
import fractionChecks from "../../../content/completion/fraction-practice-answers.json";
import primaryChecks from "../../../content/completion/primary-practice-answers.json";
import graphChecks from "../../../content/completion/grade-three-graph-answers.json";
import perimeterChecks from "../../../content/completion/grade-three-perimeter-answers.json";
import areaChecks from "../../../content/completion/grade-three-area-answers.json";
import gradeThreeChecks from "../../../content/completion/grade-three-measurement-answers.json";
import { hasVerifiedWorksheetTask, workedTaskDigest } from "./verified-worksheet-tasks";
import { measurementPractice } from "@/lib/learning/measurement-practice";
import { bankDigest, bankFamilies, familyItems } from "@/lib/learning/practice-bank";
import { acceptedBankDigests } from "@/lib/learning/practice-bank/accepted";
import timeChecks from "../../../content/completion/time-practice-answers.json";
import scaleChecks from "../../../content/completion/scale-practice-answers.json";
import displacementChecks from "../../../content/completion/displacement-practice-answers.json";
import { explanations } from "@/lib/learning/explanations";
import "server-only";
import fixedKeys from "@/lib/learning/worksheet-answers.json";
import { editorialSolutions } from "@/lib/learning/editorial-solutions";
import {
  campaignCapMicros,
  dailyCapMicros,
} from "../../../scripts/editorial/model";
import targets from "../../../content/completion/targets.json";
import directory from "@/lib/learning/council-directory.json";
import { allResources } from "@/lib/learning/catalog";
import { calendars } from "@/lib/learning/calendar-collections";
import { instruments } from "@/lib/learning/tool-catalog";
import { publicGames } from "@/lib/learning/public-games";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { allPublicPaths } from "@/lib/public-site";
import { prisma } from "@/lib/db";
import { readFileSync } from "node:fs";
import { sources } from "../../../scripts/editorial/sources";
import { feeds } from "../../../scripts/editorial/discovery";


export async function editorialProgress() {
  const now = new Date();
  const articles = await prisma.publication.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: now },
      channel: { in: ["magazine", "news"] },
    },
    select: { slug: true, channel: true, version: true },
  });
  const reviews = readFileSync("content/seo/assessments.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(
      (line) =>
        JSON.parse(line) as {
          id: string;
          primary: string;
          variants: string[];
          canonical: string | null;
        },
    );
  const registry = [...feeds, ...sources];
  const [healthy, healthyEducation, recentRun] = await Promise.all([
    prisma.newsSource.count({
      where: {
        key: { in: registry.map((s) => s.key) },
        state: "HEALTHY",
        succeededAt: { gte: new Date(+now - 48 * 3600000) },
      },
    }),
    prisma.newsSource.count({
      where: {
        key: { in: feeds.map((s) => s.key) },
        state: "HEALTHY",
        succeededAt: { gte: new Date(+now - 48 * 3600000) },
      },
    }),
    prisma.radarRun.findFirst({
      where: { finishedAt: { not: null } },
      orderBy: { finishedAt: "desc" },
      select: { finishedAt: true },
    }),
  ]);
  const olderChecks = await prisma.editorialOpportunity.findMany({
    where: {
      cluster: "historical-numerical-review",
      state: {
        in: [
          "HOLD",
          "REPAIR_PENDING",
          "REPAIRING",
          "EDITOR_REVIEW",
          "REVIEWED_EDITION_HELD",
        ],
      },
    },
    select: { source: true, state: true },
    orderBy: { source: "asc" },
  });
  const used = await prisma.editorialCharge.aggregate({
    _count: true,
    _sum: { billedMicros: true, inputTokens: true, outputTokens: true },
  });
  const pending = await prisma.editorialCharge.aggregate({
    where: { billedMicros: null },
    _sum: { reservedMicros: true },
  });
  const utcStart = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const [settledToday, unsettledToday] = await Promise.all([
    prisma.editorialCharge.aggregate({
      where: { createdAt: { gte: utcStart } },
      _sum: { billedMicros: true },
    }),
    prisma.editorialCharge.aggregate({
      where: { createdAt: { gte: utcStart }, billedMicros: null },
      _sum: { reservedMicros: true },
    }),
  ]);
  const dayBilled = settledToday._sum.billedMicros ?? 0;
  const dayReserved = unsettledToday._sum.reservedMicros ?? 0;
  const pipeline = await prisma.editorialOpportunity.groupBy({
    by: ["cluster", "state"],
    where: {
      cluster: {
        in: [
          "assisted-guides",
          "assisted-learning",
          "catalogue-printables",
          "historical-numerical-review",
          "discovered-learning-briefs",
          "learning-research-runs",
          "institution-news",
        ],
      },
    },
    _count: { _all: true },
  });
  const approvedUnits = await prisma.editorialLearningUnit.findMany({
    select: { slug: true, proof: true, worksheets: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
  const separate = await prisma.editorialPrintable.findMany({
    select: { slug:true, proof: true },
  });
  const checkedSeparateRows = separate.filter((r) => {
    const p = r.proof as {
      pages?: number;
      sha256?: string;
      blindReview?: string;
      solutionReview?: string;
    };
    return (
      p.pages === 2 &&
      /^[a-f0-9]{64}$/.test(p.sha256 ?? "") &&
      p.blindReview &&
      p.solutionReview
    );
  });
  const checkedSeparate=checkedSeparateRows.length;
  const printReceipts = approvedUnits
    .map((row) => {
      const proof = row.proof as {
        pdfs?: { slug: string; pages: number; sha256: string }[];
        blindReview?: string;
        solutionReview?: string;
      };
      const declared = new Set(
        (row.worksheets as { slug: string }[]).map((w) => w.slug),
      );
      const checked = (proof.pdfs ?? []).filter(
        (p) =>
          p.pages === 2 &&
          /^[a-f0-9]{64}$/.test(p.sha256) &&
          declared.has(p.slug),
      );
      return {
        slug: row.slug,
        updatedAt: row.updatedAt,
        checked,
        reviewed: !!(proof.blindReview && proof.solutionReview),
      };
    })
    .filter((row) => row.reviewed);
  const guides = articles.filter((a) => a.channel === "magazine");
  const paths = new Set([
    ...allPublicPaths(),
    ...articles.map((a) => "/" + a.channel + "/" + a.slug),
  ]);
  const publicPagesExcludingNews = new Set([
    ...allPublicPaths().filter(
      (path) => path !== "/news" && !path.startsWith("/news/"),
    ),
    ...guides.map((g) => "/magazine/" + g.slug),
  ]).size;
  const games = publicGames.length;
  const keys: Record<string, {prompt:string;answer:string;why:string}[]> = {...fixedKeys, ...editorialSolutions().answers};
  const reviewedSheets=new Set([...checkedSeparateRows.map(r=>r.slug),...printReceipts.flatMap(r=>r.checked.map(p=>p.slug))]);
  const reviewedAnswers=new Map<string,string[]>();
  for(const name of ["grade-two-arithmetic","grade-three-arithmetic","grade-four-arithmetic","grade-five-arithmetic","grade-six-arithmetic","preschool-maths-56"]){
    const receipt=JSON.parse(readFileSync("content/completion/"+name+"-verification.json","utf8")) as {worksheets:{url:string;independentResults?:unknown[];independentNumericResults?:unknown[]}[]};
    for(const row of receipt.worksheets)reviewedAnswers.set(row.url.split("/").pop()!, (row.independentResults??row.independentNumericResults??[]).map(String));
  }
  const verifiedPrompts=new Set<string>();
  const prompts = new Set<string>();
  for (const worksheet of allWorksheets()) {
    for (const [index,task] of (keys[worksheet.slug] ?? []).entries()) {
      if (task.prompt?.trim() && task.answer?.trim() && task.why?.trim()) {
        const normalized=task.prompt.normalize("NFC").replace(/^(בסיס|ביניים|יישום|העמקה) · /, "").replace(/\s+/g," ").trim();
        prompts.add(normalized);
        if (
          reviewedSheets.has(worksheet.slug) ||
          reviewedAnswers.get(worksheet.slug)?.[index] === task.answer.trim() ||
          hasVerifiedWorksheetTask(worksheet.slug, task)
        ) verifiedPrompts.add(normalized);
      }
    }
  }
  const publishedLessons = new Set(allResources().map(lesson => lesson.slug));
  for (const [slug, checks] of Object.entries({ ...geometryChecks, ...priceChecks, ...moneyChecks, ...imagingChecks, ...frequencyChecks, ...spreadChecks, ...sampleChecks, ...percentageChecks, ...tableChecks, ...unionChecks, ...sortingChecks, ...mosaicChecks, ...slopeChecks, ...systemsChecks, ...chanceChecks, ...searchChecks, ...binaryChecks, ...groupChecks, ...ratioChecks, ...primeChecks, ...divisionChecks, ...placeChecks, ...decimalChecks, ...fractionChecks, ...displacementChecks, ...scaleChecks, ...timeChecks, ...gradeThreeChecks, ...areaChecks, ...perimeterChecks, ...graphChecks, ...primaryChecks, ...middleChecks })) {
    if (!publishedLessons.has(slug)) continue;
    const accepted = new Set(checks.map(check => check.sha256));
    for (const { prompt, answer, why } of measurementPractice(slug)) {
      const normalized = prompt.normalize("NFC").replace(/\s+/g, " ").trim();
      prompts.add(normalized);
      const digest = workedTaskDigest({ prompt, answer, why });
      if (accepted.has(digest)) verifiedPrompts.add(normalized);
    }
  }
  // Generated practice bank: counted only for families attached to a published lesson,
  // and verified only when the independent checker's digest matches the exact text.
  for (const family of bankFamilies) {
    if (!family.lessons.some((slug) => publishedLessons.has(slug))) continue;
    const accepted = acceptedBankDigests(family.id);
    for (const item of familyItems(family.id)) {
      const normalized = item.prompt.normalize("NFC").replace(/\s+/g, " ").trim();
      prompts.add(normalized);
      if (accepted.has(bankDigest(item))) verifiedPrompts.add(normalized);
    }
  }
  const counts = {
    guides: guides.length,
    lessons: allResources().length,
    worksheets: allWorksheets().length,
    workedExercises: prompts.size,
    detailedExplanations: allResources().filter(r=>Object.hasOwn(explanations,r.slug)).length,
    calendarAndInstitutionPages: calendars.length, // Directory rows do not each have a verified canonical.
    games,
    toolsAndGames: instruments.length + 1 + games,
    calendarPages: calendars.length + 1,
    institutions: directory.length,
    healthyNewsSources: healthy,
    publicPagesExcludingNews,
    reviewedIntents: reviews.length,
    reviewedPhrases: new Set(reviews.flatMap((r) => [r.primary, ...r.variants]))
      .size,
  };
  const reviewedGuides = guides.filter((r) => r.version.startsWith("edition-"));
  // Count subject hubs and published education resources once. Administrative,
  // marketing and news URLs stay available in the separate crawl inventory.
  const qualifyingEducationPaths = new Set([
    ...allPublicPaths().filter(
      (path) =>
        /^\/(learn|worksheets|games|tools|activities|calendars|studio)\/[a-z0-9-]+$/.test(
          path,
        ) ||
        /^\/(?:teachers|parents|students|kindergarten|bagrut|worksheets|games|tools|calendars|magazine)$/.test(
          path,
        ),
    ),
    ...reviewedGuides.map((g) => "/magazine/" + g.slug),
  ]);
  const acceptanceCounts = {
    ...counts,
    workedExercises:verifiedPrompts.size,
    guides: reviewedGuides.length,
    healthyNewsSources: healthyEducation,
    calendarPages: calendars.length,
    publicPagesExcludingNews: qualifyingEducationPaths.size,
  };
  return {
      asOf: now.toISOString(),
      release: process.env.RENDER_GIT_COMMIT ?? null,
      targets,
      counts,
      acceptanceCounts,
      remaining: Object.fromEntries(
        Object.entries(targets).map(([key, target]) => [
          key,
          Math.max(
            0,
            target - acceptanceCounts[key as keyof typeof acceptanceCounts],
          ),
        ]),
      ),
      distinctPublicCanonicals: paths.size,
      reviewedEditionsLive: guides.filter((r) =>
        r.version.startsWith("edition-"),
      ).length,
      mappedIntents: reviews.filter(
        (r) => r.canonical && paths.has(r.canonical),
      ).length,
      lastCompletedNewsCycle: recentRun?.finishedAt ?? null,
      registeredNewsSources: registry.length,
      educationAndAcademicFeeds: {
        registered: feeds.length,
        independentlyHealthy: healthyEducation,
        freshnessHours: 48,
      },
      editorialProviderRequests: used._count,
      editorialExternalProviderUsd: (used._sum.billedMicros ?? 0) / 1e6,
      independentlyCheckedLearning: {
        lessons: printReceipts.length,
        standaloneCatalogueWorksheets: checkedSeparate,
        printedWorksheets:
          checkedSeparate +
          printReceipts.reduce((n, r) => n + r.checked.length, 0),
        latest: printReceipts.slice(0, 3).map((r) => ({
          lesson: "/learn/" + r.slug,
          worksheets: r.checked.map((p) => "/worksheets/" + p.slug),
          updatedAt: r.updatedAt,
        })),
      },
      additionalArithmeticChecks: olderChecks
        .filter(
          (row) =>
            /^\/worksheets\/[a-z0-9-]+$/.test(row.source) &&
            paths.has(row.source),
        )
        .map((row) => ({ canonical: row.source, stage: row.state })),
      spendingMode:
        "Separate editorial usage ledger with pre-request reservations and campaign and daily ceilings",
      editorialUnsettledReserveUsd: (pending._sum.reservedMicros ?? 0) / 1e6,
      editorialSpendCeilingsUsd: {
        campaign: campaignCapMicros / 1e6,
        daily: dailyCapMicros / 1e6,
      },
      editorialTodayUsd: {
        utcDate: utcStart.toISOString().slice(0, 10),
        billed: dayBilled / 1e6,
        unsettledReserve: dayReserved / 1e6,
        availableAfterReservations:
          Math.max(0, dailyCapMicros - dayBilled - dayReserved) / 1e6,
        resetsAt: new Date(+utcStart + 86400000).toISOString(),
      },
      editorialTokens: {
        input: used._sum.inputTokens ?? 0,
        output: used._sum.outputTokens ?? 0,
      },
      editorialWorkflow: pipeline.map((r) => ({
        kind: r.cluster,
        state: r.state,
        count: r._count._all,
      })),
      independentlyModelReviewedGuides: guides.filter((g) =>
        g.version.startsWith("edition-assisted-"),
      ).length,
      countBasis:
        "Catalogue and published rows. Content depth and actual search index membership require separate evidence.",
  };
}
