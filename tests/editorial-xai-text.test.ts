import { withJerusalemSession } from "./editorial-charge-zone";
import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { writeJson, xaiMonthlyCapMicros, textProvider } from "../scripts/editorial/model";

const db = new PrismaClient();
afterAll(() => db.$disconnect());
const clean = async () => {
  await db.providerCircuit.deleteMany();
  await db.editorialCharge.deleteMany({ where: { task: { startsWith: "test-xai-" } } });
};
beforeEach(async () => {
  await clean();
  vi.stubEnv("XAI_API_KEY", "test-fixture");
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  vi.stubEnv("KITA_XAI_ALL_TRACKS", "on");
});
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await clean();
});
const ok = (ticks?: number) =>
  Response.json({
    choices: [{ finish_reason: "stop", message: { content: '{"ok":true}' } }],
    usage: { prompt_tokens: 1000, completion_tokens: 200, ...(ticks === undefined ? {} : { cost_in_usd_ticks: ticks }) },
  });

it("counts a text reservation at UTC midnight in a non-UTC database session", async () => {
  const { xaiDailyCapMicros } = await import("../scripts/editorial/model");
  const provider = vi.fn();
  vi.stubGlobal("fetch", provider);
  await withJerusalemSession(async (session, midnight) => {
    await session.editorialCharge.create({ data: {
      task: "test-xai-midnight", stage: "author", model: "grok-x",
      month: midnight.toISOString().slice(0, 7), createdAt: midnight, reservedMicros: xaiDailyCapMicros,
    } });
    await expect(writeJson(session, "test-xai-next", "author", "Return JSON", "Example", 300))
      .rejects.toThrow("budget");
    expect(provider).not.toHaveBeenCalled();
  });
});

it("prefers xAI when its key exists and can be switched back to OpenAI", () => {
  expect(textProvider()).toBe("xai");
  vi.stubEnv("KITA_TEXT_PROVIDER", "openai");
  expect(textProvider()).toBe("openai");
  vi.stubEnv("KITA_EDITORIAL_MODEL", "off");
  expect(textProvider()).toBeNull();
});

it("writes through xAI with a grok model, settles at the reported cost and keeps its own breaker", async () => {
  const call = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("https://api.x.ai/v1/chat/completions");
    const body = JSON.parse(String(init.body));
    expect(body.model).toMatch(/^grok-/);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-fixture");
    return ok(21_310_000); // $0.002131
  });
  vi.stubGlobal("fetch", call);
  expect(await writeJson(db, "test-xai-ok", "news-independent-review", "Return JSON", "Example", 300)).toEqual({ ok: true });
  const r = await db.editorialCharge.findFirstOrThrow({ where: { task: "test-xai-ok" } });
  expect([r.result, r.billedMicros, r.model.startsWith("grok")]).toEqual(["METERED", 2131, true]);
  expect(await db.providerCircuit.findUnique({ where: { provider: "openai" } })).toBeNull();
});

it("falls back to the list price when xAI reports no cost", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => ok()));
  await writeJson(db, "test-xai-list", "review", "Return JSON", "Example", 300);
  const r = await db.editorialCharge.findFirstOrThrow({ where: { task: "test-xai-list" } });
  expect(r.billedMicros).toBe(Math.ceil((125 * 1000 + 250 * 200) / 100));
});

it("opens only the xAI text breaker on a quota refusal", async () => {
  const call = vi.fn(async () => Response.json({ code: "insufficient_quota" }, { status: 429 }));
  vi.stubGlobal("fetch", call);
  await expect(writeJson(db, "test-xai-429", "review", "Return JSON", "Example", 300)).rejects.toThrow(/provider-429/);
  expect((await db.providerCircuit.findUniqueOrThrow({ where: { provider: "xai-text" } })).state).toBe("open");
  expect(await db.providerCircuit.findUnique({ where: { provider: "openai" } })).toBeNull();
  await expect(writeJson(db, "test-xai-429b", "review", "Return JSON", "Example", 300)).rejects.toThrow(/circuit-/);
  expect(call).toHaveBeenCalledTimes(1);
});

it("stops at the monthly xAI cap, ignoring OpenAI spend and earlier months", async () => {
  const month = new Date().toISOString().slice(0, 7);
  // Earlier OpenAI spend and an earlier xAI month do not count against this month's xAI cap.
  await db.editorialCharge.createMany({
    data: [
      { task: "test-xai-old-openai", stage: "review", model: "gpt-4o-mini", month, reservedMicros: xaiMonthlyCapMicros },
      { task: "test-xai-old-month", stage: "review", model: "grok-x", month: "2020-01", reservedMicros: xaiMonthlyCapMicros, createdAt: new Date("2020-01-01") },
    ],
  });
  vi.stubGlobal("fetch", vi.fn(async () => ok(1000)));
  await expect(writeJson(db, "test-xai-free", "review", "Return JSON", "Example", 300)).resolves.toEqual({ ok: true });
  await db.editorialCharge.create({
    data: { task: "test-xai-full", stage: "review", model: "grok-x", month, reservedMicros: xaiMonthlyCapMicros },
  });
  const call = vi.fn();
  vi.stubGlobal("fetch", call);
  await expect(writeJson(db, "test-xai-capped", "review", "Return JSON", "Example", 300)).rejects.toThrow("budget");
  expect(call).not.toHaveBeenCalled();
});

it("keeps a news allowance after the other tracks used up their day", async () => {
  const { xaiDailyCapMicros } = await import("../scripts/editorial/model");
  const month = new Date().toISOString().slice(0, 7);
  await db.editorialCharge.create({
    data: { task: "test-xai-packs", stage: "author", model: "grok-x", month, reservedMicros: xaiDailyCapMicros },
  });
  const call = vi.fn(async () => ok(1000));
  vi.stubGlobal("fetch", call);
  await expect(writeJson(db, "test-xai-pack2", "author", "Return JSON", "Example", 300)).rejects.toThrow("budget");
  expect(call).not.toHaveBeenCalled();
  await expect(writeJson(db, "test-xai-news", "news-author", "Return JSON", "Example", 300)).resolves.toEqual({ ok: true });
  expect(call).toHaveBeenCalledTimes(1);
});

it("by default spends the owner's xAI key on news only", async () => {
  vi.stubEnv("KITA_XAI_ALL_TRACKS", "");
  const call = vi.fn(async () => ok(1000));
  vi.stubGlobal("fetch", call);
  await expect(writeJson(db, "test-xai-lesson", "author", "Return JSON", "Example", 300)).rejects.toThrow("owner-news-only");
  expect(call).not.toHaveBeenCalled();
  expect(await db.editorialCharge.count({ where: { task: "test-xai-lesson" } })).toBe(0);
  await expect(writeJson(db, "test-xai-news-ok", "news-author", "Return JSON", "Example", 300)).resolves.toEqual({ ok: true });
});
