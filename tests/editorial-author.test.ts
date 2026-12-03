import { afterAll, afterEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { writeJson, campaignCapMicros } from "../scripts/editorial/model";
import { approveShape } from "../scripts/editorial/guide-author";
import { readEditions } from "../scripts/editorial/editions";
const db = new PrismaClient();
afterAll(() => db.$disconnect());
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await db.editorialCharge.deleteMany({
    where: { task: { startsWith: "test-meter-" } },
  });
});
it("reserves before the call, settles priced usage and does not expose classroom context", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  vi.stubEnv("KITA_EDITORIAL_MODEL", "on");
  const call = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(
      await db.editorialCharge.count({
        where: { task: "test-meter-success", result: "RESERVED" },
      }),
    ).toBe(1);
    expect(JSON.parse(String(init.body)).messages).toHaveLength(2);
    return Response.json({
      choices: [{ finish_reason: "stop", message: { content: '{"ok":true}' } }],
      usage: { prompt_tokens: 100, completion_tokens: 50 },
    });
  });
  vi.stubGlobal("fetch", call);
  expect(
    await writeJson(
      db,
      "test-meter-success",
      "review",
      "Return JSON",
      "Public worked example",
      160,
    ),
  ).toEqual({ ok: true });
  const receipt = await db.editorialCharge.findFirstOrThrow({
    where: { task: "test-meter-success" },
  });
  expect(receipt.billedMicros).toBe(45);
  expect(receipt.reservedMicros).toBeGreaterThan(45);
});
it("blocks even overlapping calls at the campaign ceiling", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  await db.editorialCharge.create({
    data: {
      task: "test-meter-limit",
      stage: "review",
      model: "test",
      month: "2020-01",
      reservedMicros: campaignCapMicros,
      createdAt: new Date("2020-01-01"),
    },
  });
  const call = vi.fn();
  vi.stubGlobal("fetch", call);
  const results = await Promise.allSettled(
    [1, 2].map(() =>
      writeJson(
        db,
        "test-meter-capped",
        "author",
        "Return JSON",
        "Example",
        500,
      ),
    ),
  );
  expect(results.every((x) => x.status === "rejected")).toBe(true);
  expect(call).not.toHaveBeenCalled();
});
it("keeps an uncertain transport charge reserved and identifies reused paragraphs", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Error("timeout")));
  await expect(
    writeJson(
      db,
      "test-meter-unknown",
      "review",
      "Return JSON",
      "Example",
      150,
    ),
  ).rejects.toThrow("transport");
  const row = await db.editorialCharge.findFirstOrThrow({
    where: { task: "test-meter-unknown" },
  });
  expect(row.billedMicros).toBeNull();
  expect(row.result).toBe("UNCONFIRMED");
  const d = readEditions().find(
    (x) => x.slug === "choose-the-denominator",
  )!.data;
  const prepared = { title: d.title, intro: d.intro, sections: d.sections };
  expect(() =>
    approveShape(prepared, [d.sections.map((s) => s.text).join(" ")]),
  ).toThrow();
});
