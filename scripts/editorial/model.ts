import type { PrismaClient } from "@prisma/client";
import {
  classifyFailure,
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

/**
 * Shared circuit gate. While the breaker is open nobody calls the provider and no
 * spend is reserved. When the wait is over exactly one caller claims a probe.
 */
export async function circuitGate(db: PrismaClient, now = Date.now(), provider = PROVIDER) {
  const [c] = await db.$queryRaw<
    { state: string; category: string | null; retryAt: Date | null }[]
  >`SELECT state, category, "retryAt" FROM "ProviderCircuit" WHERE provider = ${provider}`;
  if (!c || c.state !== "open") return;
  if (c.retryAt && +c.retryAt > now)
    throw new ProviderPause(
      Math.max(60_000, +c.retryAt - now),
      "circuit-" + (c.category ?? "open"),
    );
  const at = new Date(now);
  const claimed = await db.$executeRaw`UPDATE "ProviderCircuit"
    SET "retryAt" = ${new Date(now + 10 * 60_000)}, "lastProbeAt" = ${at}, "updatedAt" = ${at}
    WHERE provider = ${provider} AND state = 'open' AND ("retryAt" IS NULL OR "retryAt" <= ${at})`;
  if (claimed !== 1) throw new ProviderPause(60_000, "circuit-probe-in-progress");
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
  const key = process.env.OPENAI_API_KEY;
  if (!key || process.env.KITA_EDITORIAL_MODEL === "off")
    throw new ProviderPause(3600000, "disabled");
  if (evidence.length > 45000 || limit > 7000 || limit < 100)
    throw new Error("Editorial request bounds");
  // The 403/404 fallback to the default model is part of the same (possibly probing) request.
  if (!useDefaultModel) await circuitGate(db);
  const messages = [
    { role: "system", content: instructions },
    { role: "user", content: evidence },
  ];
  const model =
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
  const reserve = charge(
    model,
    Buffer.byteLength(JSON.stringify({ messages, format })) + 512,
    limit,
  );
  const now = new Date();
  const receipt = await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(649051)::text`;
    const enabled = await tx.editorialSetting.findUnique({
      where: { key: "auto-publish" },
    });
    if (enabled?.enabled === false) throw new ProviderPause(300000, "paused");
    const start = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
    const [row] = await tx.$queryRaw<{ life: bigint; day: bigint }[]>`
      SELECT COALESCE(sum(COALESCE("billedMicros", "reservedMicros")),0)::bigint AS life,
      COALESCE(sum(COALESCE("billedMicros", "reservedMicros")) FILTER (WHERE "createdAt" >= ${start}),0)::bigint AS day
      FROM "EditorialCharge" WHERE stage <> 'illustration'`; // illustrations have their own cap
    if (
      Number(row.life) + reserve > campaignCapMicros ||
      Number(row.day) + reserve > dailyCapMicros
    )
      throw new ProviderPause(3600000, "budget");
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
  // Another track may have opened the breaker while this one waited for a slot.
  const [circuit] = await db.$queryRaw<{ state: string; category: string | null; retryAt: Date | null }[]>`
    SELECT state, category, "retryAt" FROM "ProviderCircuit" WHERE provider = ${PROVIDER}`;
  if (circuit?.state === "open" && circuit.retryAt && +circuit.retryAt > Date.now() && !useDefaultModel) {
    releaseProvider();
    await update({ result: "SKIPPED_CIRCUIT", billedMicros: 0 });
    throw new ProviderPause(Math.max(60_000, +circuit.retryAt - Date.now()), "circuit-" + (circuit.category ?? "open"));
  }
  try {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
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
    const delay = await circuitFailure(db, "transient", null, null);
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
  await circuitSuccess(db);
  await update({
    result: "METERED",
    inputTokens: inCount,
    outputTokens: outCount,
    billedMicros: charge(model, inCount, outCount),
  });
  if (body.choices?.[0]?.finish_reason !== "stop")
    throw Error("Incomplete provider output");
  return JSON.parse(body.choices[0].message.content);
}
