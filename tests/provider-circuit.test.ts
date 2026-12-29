import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma, resetDb } from "./helpers";
import { classifyFailure, nextRetryDelay, retryAfterMs, sanitizeProviderCode } from "@/lib/provider-circuit";
import { circuitFailure, circuitGate, circuitSuccess, ProviderPause, writeJson } from "../scripts/editorial/model";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("provider error classification", () => {
  it("distinguishes exhausted credit from rate limiting (both are HTTP 429)", () => {
    const quota = sanitizeProviderCode({ error: { type: "insufficient_quota", code: "credit_balance_exhausted", message: "You have no credits… https://platform.openai.com/" } });
    expect(quota).toBe("insufficient_quota/credit_balance_exhausted");
    expect(classifyFailure(429, quota)).toBe("quota");
    expect(classifyFailure(429, "requests/rate_limit_exceeded")).toBe("rate");
    expect(classifyFailure(429, null)).toBe("rate");
    expect(classifyFailure(401, null)).toBe("auth");
    expect(classifyFailure(503, null)).toBe("transient");
    expect(classifyFailure("transport", null)).toBe("transient");
    expect(classifyFailure(400, null)).toBeNull();
  });
  it("never keeps message text or odd characters", () => {
    expect(sanitizeProviderCode({ error: { type: "Bad Type!<script>", code: 42 } })).toBe("badtypescript");
    expect(sanitizeProviderCode("nope")).toBeNull();
    expect(sanitizeProviderCode({})).toBeNull();
  });
  it("honours Retry-After (seconds or date) within bounds", () => {
    expect(retryAfterMs("20")).toBe(20_000);
    expect(retryAfterMs("999999")).toBe(86_400_000);
    expect(retryAfterMs(new Date(Date.now() + 60_000).toUTCString())).toBeGreaterThan(50_000);
    expect(retryAfterMs("soon")).toBeNull();
    expect(retryAfterMs(null)).toBeNull();
  });
  it("backs off exponentially with jitter, capped per category", () => {
    const mid = () => 0.5;
    expect(nextRetryDelay("quota", 1, null, mid)).toBe(30 * 60_000);
    expect(nextRetryDelay("quota", 2, null, mid)).toBe(60 * 60_000);
    expect(nextRetryDelay("quota", 10, null, mid)).toBe(6 * 3_600_000);
    expect(nextRetryDelay("rate", 1, null, mid)).toBe(30_000);
    expect(nextRetryDelay("rate", 1, 90_000, mid)).toBe(90_000);
    const low = nextRetryDelay("rate", 3, null, () => 0), high = nextRetryDelay("rate", 3, null, () => 1);
    expect(low).toBeLessThan(high);
    expect(low).toBeGreaterThanOrEqual(0.85 * 120_000 - 1);
  });
});

describe("shared circuit across tracks", () => {
  it("one failure pauses every caller; only one probe is allowed when the wait ends", async () => {
    await circuitGate(prisma); // closed: passes
    const t0 = new Date("2026-12-05T10:00:00Z");
    const delay = await circuitFailure(prisma, "quota", "insufficient_quota/credit_balance_exhausted", null, t0);
    expect(delay).toBeGreaterThanOrEqual(0.85 * 30 * 60_000);
    // Any track during the wait is paused without calling the provider.
    await expect(circuitGate(prisma, +t0 + 60_000)).rejects.toBeInstanceOf(ProviderPause);
    await expect(circuitGate(prisma, +t0 + 60_000)).rejects.toThrow(/circuit-quota/);
    // After the wait: concurrent callers race; exactly one gets the probe.
    const later = +t0 + delay + 1000;
    const results = await Promise.allSettled([circuitGate(prisma, later), circuitGate(prisma, later), circuitGate(prisma, later)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    // Probe failed again: the next wait doubles.
    const second = await circuitFailure(prisma, "quota", "insufficient_quota", null, new Date(later + 1000));
    expect(second).toBeGreaterThan(delay);
    const row = await prisma.providerCircuit.findUniqueOrThrow({ where: { provider: "openai" } });
    expect(row).toMatchObject({ state: "open", category: "quota", failures: 2 });
    // Probe succeeds: closed for everyone.
    await circuitSuccess(prisma);
    await circuitGate(prisma);
    expect(await prisma.providerCircuit.findUniqueOrThrow({ where: { provider: "openai" } })).toMatchObject({ state: "closed", failures: 0, category: null });
  });
  it("sends one metered recovery request after a quota cooldown", async () => {
    vi.stubEnv("KITA_TEXT_PROVIDER", "openai");
    vi.stubEnv("KITA_EDITORIAL_MODEL", "gpt-4o-mini");
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    const provider = vi.fn().mockResolvedValue(Response.json({
      usage: { prompt_tokens: 30, completion_tokens: 12 },
      choices: [{ finish_reason: "stop", message: { content: '{"ok":true}' } }],
    }));
    vi.stubGlobal("fetch", provider);
    try {
      await circuitFailure(prisma, "quota", "insufficient_quota", null);
      const write = () => writeJson(prisma, "test-recovery", "news-author", "fixture", "fixture", 100);
      await expect(write()).rejects.toThrow(/circuit-quota/);
      expect(await prisma.editorialCharge.count()).toBe(0);
      expect(provider).not.toHaveBeenCalled();
      await prisma.providerCircuit.update({ where: { provider: "openai" }, data: { retryAt: new Date(0) } });
      await expect(write()).resolves.toEqual({ ok: true });
      expect(provider).toHaveBeenCalledTimes(1);
      const receipt = await prisma.editorialCharge.findFirstOrThrow();
      expect(receipt.result).toBe("METERED");
      expect(receipt.billedMicros).toBeGreaterThan(0);
      expect((await prisma.providerCircuit.findUniqueOrThrow({ where: { provider: "openai" } })).state).toBe("closed");
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
  it("a different failure category restarts the backoff", async () => {
    await circuitFailure(prisma, "rate", null, null);
    await circuitFailure(prisma, "rate", null, null);
    await circuitFailure(prisma, "quota", "insufficient_quota", null);
    expect((await prisma.providerCircuit.findUniqueOrThrow({ where: { provider: "openai" } })).failures).toBe(1);
  });
});

it("recognises an empty xAI balance without keeping the provider's sentence", async () => {
  const { sanitizeProviderCode, classifyFailure } = await import("../src/lib/provider-circuit");
  const code = sanitizeProviderCode({ code: "permission", error: "Your team 1234 has used all available credits or reached its monthly spending limit." });
  expect(code).toBe("credit_balance_exhausted");
  expect(classifyFailure(403, code)).toBe("quota");
  expect(classifyFailure(403, sanitizeProviderCode({ error: "Invalid key abc" }))).toBe("auth");
});
