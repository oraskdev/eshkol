import type { PrismaClient } from "@prisma/client";
import {
  classifyFailure,
  NEEDS_OWNER,
  nextRetryDelay,
  retryAfterMs,
  sanitizeProviderCode,
  type FailureCategory,
} from "../../src/lib/provider-circuit";

// USD per million tokens. Pin the priced snapshot, including for the independent review.
export const editorialModel = "gpt-4o-mini-2024-07-18";
export const editorialPricingSource =
  "https://developers.openai.com/api/docs/models/gpt-4o-mini";
export const campaignCapMicros = 35_000_000;
export const dailyCapMicros = 8_000_000;
// https://developers.openai.com/api/docs/models/gpt-4.1-mini
const solvingModel = "gpt-4.1-mini-2025-04-14";
const charge = (model: string, input: number, output: number) =>
  model === solvingModel
    ? Math.ceil((40 * input + 160 * output) / 100)
    : Math.ceil((15 * input + 60 * output) / 100);

export class ProviderPause extends Error {
  constructor(
    public readonly delayMs: number,
    reason: string,
  ) {
    super(reason);
  }
}

const PROVIDER = "openai";

// The owner moved article writing to xAI (2026-12-05) while the OpenAI account has no credit.
// xAI is used whenever its key exists, unless KITA_TEXT_PROVIDER=openai.
// Prices from https://api.x.ai/v1/language-models: grok-4.20 non-reasoning $1.25 in / $2.50 out per 1M tokens.
export const XAI_TEXT_PROVIDER = "xai-text";
export const xaiTextModel = process.env.KITA_XAI_TEXT_MODEL || "grok-4.20-0309-non-reasoning";
const xaiCharge = (input: number, output: number) => Math.ceil((125 * input + 250 * output) / 100);
export const xaiMonthlyCapMicros = Math.round(Number(process.env.KITA_XAI_TEXT_MONTHLY_CAP_USD || 10) * 1e6);
// Spread across the month: other tracks get ~$7 (≈$0.23/day); news keeps its own $3 reserve
// (≈$0.10/day) so daily news never starves behind the large learning packs.
export const xaiDailyCapMicros = Math.round(Number(process.env.KITA_XAI_TEXT_DAILY_CAP_USD || 0.23) * 1e6);
export const xaiNewsDailyCapMicros = Math.round(Number(process.env.KITA_XAI_NEWS_DAILY_CAP_USD || 0.1) * 1e6);
export const xaiNewsReserveMicros = Math.round(Number(process.env.KITA_XAI_NEWS_MONTHLY_RESERVE_USD || 3) * 1e6);
export const isNewsStage = (stage: string) => stage.startsWith("news-");
export function textProvider(): "xai" | "openai" | null {
  if (process.env.KITA_EDITORIAL_MODEL === "off") return null;
  if (process.env.XAI_API_KEY && process.env.KITA_TEXT_PROVIDER !== "openai") return "xai";
  return process.env.OPENAI_API_KEY ? "openai" : null;
}
/**
 * News may move from OpenAI to the owner's xAI key while the OpenAI account has no credit or its key
 * is refused. xAI is approved for daily news only, so no other stage moves, and never the other way.
 */
export async function newsProvider(db: PrismaClient, now = new Date()): Promise<"xai" | "openai" | null> {
  const chosen = textProvider();
  if (chosen !== "openai" || !process.env.XAI_API_KEY) return chosen;
  return (await needsOwner(db, PROVIDER, now)) ? "xai" : "openai";
}
async function needsOwner(db: PrismaClient, provider: string, now: Date) {
  const c = await db.providerCircuit.findUnique({ where: { provider } });
  const waiting = c?.state === "open" && c.retryAt !== null && c.retryAt > now;
  return waiting && NEEDS_OWNER.includes(c.category as FailureCategory) ? c.category : null;
}
/** Why no account can write news right now ("quota" or "auth"), or null when one can be tried. */
export async function newsCreditPause(db: PrismaClient, now = new Date()) {
  const provider = await newsProvider(db, now);
  return provider ? needsOwner(db, provider === "xai" ? XAI_TEXT_PROVIDER : PROVIDER, now) : null;
}
/** True when some text provider is configured for the editorial tracks. */
export const textModelEnabled = () => textProvider() !== null;

/**
 * Shared circuit gate. While the breaker is open nobody calls the provider and no
 * spend is reserved. When the wait is over exactly one caller claims a probe.
 */
export async function circuitGate(db: PrismaClient, now = Date.now(), provider = PROVIDER, claimProbe = true) {
  const [c] = await db.$queryRaw<
    { state: string; category: string | null; retryAt: Date | null }[]
  >`SELECT state, category, "retryAt" FROM "ProviderCircuit" WHERE provider = ${provider}`;
  if (!c || c.state !== "open") return;
  if (c.retryAt && +c.retryAt > now)
    throw new ProviderPause(
      Math.max(60_000, +c.retryAt - now),
      "circuit-" + (c.category ?? "open"),
    );
  if (!claimProbe) return;
  const at = new Date(now);
  const claimed = await db.$executeRaw`UPDATE "ProviderCircuit"
    SET "retryAt" = ${new Date(now + 10 * 60_000)}, "lastProbeAt" = ${at}, "updatedAt" = ${at}
    WHERE provider = ${provider} AND state = 'open' AND ("retryAt" IS NULL OR "retryAt" <= ${at})`;
  if (claimed !== 1) throw new ProviderPause(60_000, "circuit-probe-in-progress");
  return true;
}

/** Records a provider failure for every track and returns how long all of them should wait. */
export async function circuitFailure(
  db: PrismaClient,
  category: FailureCategory,
  code: string | null,
  retryAfter: number | null,
  now = new Date(),
  provider = PROVIDER,
) {
  const prev = await db.providerCircuit.findUnique({ where: { provider } });
  const failures =
    (prev?.state === "open" && prev.category === category ? prev.failures : 0) + 1;
  const delay = nextRetryDelay(category, failures, retryAfter);
  const data = {
    state: "open",
    category,
    code,
    openedAt: prev?.state === "open" && prev.openedAt ? prev.openedAt : now,
    retryAt: new Date(+now + delay),
    failures,
    lastFailureAt: now,
  };
  await db.providerCircuit.upsert({
    where: { provider },
    create: { provider, ...data },
    update: data,
  });
  return delay;
}

export async function circuitSuccess(db: PrismaClient, now = new Date(), provider = PROVIDER) {
  await db.providerCircuit.upsert({
    where: { provider },
    create: { provider, state: "closed", lastSuccessAt: now },
    update: { state: "closed", category: null, code: null, retryAt: null, failures: 0, lastSuccessAt: now },
  });
}

// At most N concurrent provider requests per process across all tracks.
const providerLimit = Math.max(1, Number(process.env.KITA_PROVIDER_CONCURRENCY || 2));
let providerActive = 0;
const providerWaiters: (() => void)[] = [];
async function acquireProvider() {
  if (providerActive >= providerLimit)
    await new Promise<void>((resolve) => providerWaiters.push(resolve));
  providerActive++;
}
function releaseProvider() {
  providerActive--;
  providerWaiters.shift()?.();
}

export async function writeJson(
  db: PrismaClient,
  task: string,
  stage: string,
  instructions: string,
  evidence: string,
  limit: number,
  schema?: Record<string, unknown>,
  useDefaultModel = false,
): Promise<unknown> {
  const provider = isNewsStage(stage) ? await newsProvider(db) : textProvider();
  if (!provider) throw new ProviderPause(3600000, "disabled");
  const xai = provider === "xai";
  const key = (xai ? process.env.XAI_API_KEY : process.env.OPENAI_API_KEY)!;
  const breaker = xai ? XAI_TEXT_PROVIDER : PROVIDER;
  // Owner's rule (2026-12-05): their xAI key writes daily news only. Lessons, worksheets, guides
  // and the magazine are authored in the repository instead. KITA_XAI_ALL_TRACKS=on lifts this.
  if (xai && !isNewsStage(stage) && process.env.KITA_XAI_ALL_TRACKS !== "on")
    throw new ProviderPause(6 * 3600000, "owner-news-only");
  if (evidence.length > 45000 || limit > 7000 || limit < 100)
    throw new Error("Editorial request bounds");
  // The 403/404 fallback to the default model is part of the same (possibly probing) request.
  // Check the cooldown before reserving funds. Only claim the retry when ready to send.
  if (!useDefaultModel) await circuitGate(db, Date.now(), breaker, false);
  const messages = [
    { role: "system", content: instructions },
    { role: "user", content: evidence },
  ];
  const model = xai ? xaiTextModel :
    [
      "blind-indexed",
      "blind-layered",
      "blind-by-resource",
      "paper-blind",
      "news-independent-review",
      "passage-blind-review",
      "author-revision",
      "author-proof-revision",
    ].includes(stage) && !useDefaultModel
      ? solvingModel
      : editorialModel;
  const format = schema
    ? {
        type: "json_schema",
        json_schema: { name: "educational_review", strict: true, schema },
      }
    : { type: "json_object" };
  const inputBound = Buffer.byteLength(JSON.stringify({ messages, format })) + 512;
  const reserve = xai ? xaiCharge(inputBound, limit) : charge(model, inputBound, limit);
  const now = new Date();
  const receipt = await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(649051)::text`;
    const enabled = await tx.editorialSetting.findUnique({
      where: { key: "auto-publish" },
    });
    if (enabled?.enabled === false) throw new ProviderPause(300000, "paused");
    const start = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
    const news = xai && isNewsStage(stage);
    const [row] = await tx.$queryRaw<{ life: bigint; lane: bigint; day: bigint }[]>`
      SELECT COALESCE(sum(COALESCE("billedMicros", "reservedMicros")),0)::bigint AS life,
      COALESCE(sum(COALESCE("billedMicros", "reservedMicros")) FILTER (WHERE (stage LIKE 'news-%') = ${news}),0)::bigint AS lane,
      COALESCE(sum(COALESCE("billedMicros", "reservedMicros")) FILTER (WHERE "createdAt" >= (${start}::timestamptz AT TIME ZONE 'UTC')
        AND (${!xai} OR (stage LIKE 'news-%') = ${news})),0)::bigint AS day
      FROM "EditorialCharge" WHERE stage <> 'illustration'
        AND (model LIKE 'grok%') = ${xai}
        AND (${!xai} OR month = ${now.toISOString().slice(0, 7)})`; // illustrations have their own cap
    // OpenAI: lifetime campaign + daily cap. xAI: monthly cap with a news reserve, and a daily
    // allowance per lane (news / everything else).
    const over = xai
      ? Number(row.life) + reserve > xaiMonthlyCapMicros ||
        (!news && Number(row.lane) + reserve > xaiMonthlyCapMicros - xaiNewsReserveMicros) ||
        Number(row.day) + reserve > (news ? xaiNewsDailyCapMicros : xaiDailyCapMicros)
      : Number(row.life) + reserve > campaignCapMicros || Number(row.day) + reserve > dailyCapMicros;
    if (over) throw new ProviderPause(3600000, "budget");
    return tx.editorialCharge.create({
      data: {
        task,
        stage,
        model,
        month: now.toISOString().slice(0, 7),
        reservedMicros: reserve,
      },
    });
  });
  const update = (data: {
    result: string;
    billedMicros?: number;
    inputTokens?: number;
    outputTokens?: number;
  }) => db.editorialCharge.update({ where: { id: receipt.id }, data });
  let res: Response;
  await acquireProvider();
  let recoveryProbe = false;
  try {
    if (!useDefaultModel) recoveryProbe = Boolean(await circuitGate(db, Date.now(), breaker));
  } catch (error) {
    releaseProvider();
    await update({ result: "SKIPPED_CIRCUIT", billedMicros: 0 });
    throw error;
  }
  try {
    res = await fetch(xai ? "https://api.x.ai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(100000),
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        response_format: format,
        messages,
        max_completion_tokens: limit,
        temperature: stage.startsWith("author") ? 0.62 : 0,
      }),
    });
  } catch {
    releaseProvider();
    await update({ result: "UNCONFIRMED" }); // The provider might have processed the request.
    const delay = await circuitFailure(db, "transient", null, null, new Date(), breaker);
    throw new ProviderPause(delay, "transport");
  }
  releaseProvider();
  if (!res.ok) {
    const refused = [400, 401, 403, 404, 429].includes(res.status);
    // Sanitized machine code only (e.g. insufficient_quota/credit_balance_exhausted), never the message.
    const code = sanitizeProviderCode(await res.json().catch(() => null));
    await update({
      result: "HTTP_" + res.status + (code ? ":" + code : ""),
      ...(refused ? { billedMicros: 0 } : {}),
    });
    if (
      !xai &&
      model === solvingModel &&
      stage !== "news-independent-review" &&
      [403, 404].includes(res.status)
    )
      return writeJson(
        db,
        task,
        stage,
        instructions,
        evidence,
        limit,
        schema,
        true,
      );
    const category = classifyFailure(res.status, code);
    if (category) {
      const delay = await circuitFailure(
        db,
        category,
        code,
        retryAfterMs(res.headers.get("retry-after")),
        new Date(),
        breaker,
      );
      throw new ProviderPause(delay, "provider-" + res.status + (code ? ":" + code : ""));
    }
    throw new ProviderPause(
      res.status === 404 ? 86400000 : 900000,
      "provider-" + res.status,
    );
  }
  const body = await res.json();
  const inCount = body.usage?.prompt_tokens,
    outCount = body.usage?.completion_tokens;
  if (
    !Number.isSafeInteger(inCount) ||
    !Number.isSafeInteger(outCount) ||
    inCount < 0 ||
    outCount < 0
  ) {
    await update({ result: "USAGE_UNKNOWN" });
    throw new ProviderPause(3600000, "unreported-usage");
  }
  await circuitSuccess(db, new Date(), breaker);
  // xAI reports the exact cost in 1e-10 USD ticks; fall back to the list price.
  const ticks = body.usage?.cost_in_usd_ticks;
  await update({
    result: "METERED",
    inputTokens: inCount,
    outputTokens: outCount,
    billedMicros: xai
      ? Number.isSafeInteger(ticks) && ticks >= 0 ? Math.ceil(ticks / 10_000) : xaiCharge(inCount, outCount)
      : charge(model, inCount, outCount),
  });
  if (recoveryProbe) console.info("Provider recovery receipt", provider, "METERED");
  if (isNewsStage(stage)) console.info("News model receipt", provider, stage, "METERED");
  if (body.choices?.[0]?.finish_reason !== "stop")
    throw Error("Incomplete provider output");
  return JSON.parse(body.choices[0].message.content);
}
