import type { PrismaClient } from "@prisma/client";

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
      FROM "EditorialCharge"`;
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
    await update({ result: "UNCONFIRMED" }); // The provider might have processed the request.
    throw new ProviderPause(300000, "transport");
  }
  if (!res.ok) {
    const refused = [400, 401, 403, 404, 429].includes(res.status);
    await update({
      result: "HTTP_" + res.status,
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
    throw new ProviderPause(
      [401, 403, 404].includes(res.status) ? 86400000 : 900000,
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
