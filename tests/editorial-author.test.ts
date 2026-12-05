import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { writeJson, campaignCapMicros } from "../scripts/editorial/model";
import { approveShape } from "../scripts/editorial/guide-author";
import { readEditions } from "../scripts/editorial/editions";
const db = new PrismaClient();
afterAll(() => db.$disconnect());
// Other test files may leave an open breaker behind; start every test with a closed one.
beforeEach(() => db.providerCircuit.deleteMany());
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  // Simulated provider failures open the shared breaker; each test starts with a closed one.
  await db.providerCircuit.deleteMany();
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

it("reserves indexed blind reviews at the selected solver's own price", async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      expect(body.model).toBe("gpt-4.1-mini-2025-04-14");
      expect(body.response_format.json_schema.strict).toBe(true);
      return Response.json({
        choices: [
          { finish_reason: "stop", message: { content: '{"answer":"a"}' } },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 50 },
      });
    }),
  );
  await writeJson(
    db,
    "test-meter-indexed",
    "blind-indexed",
    "Solve independently",
    "{}",
    300,
    {
      type: "object",
      properties: { answer: { type: "string" } },
      required: ["answer"],
      additionalProperties: false,
    },
  );
  const receipt = await db.editorialCharge.findFirstOrThrow({
    where: { task: "test-meter-indexed" },
  });
  expect(receipt.billedMicros).toBe(120);
  expect(receipt.reservedMicros).toBeGreaterThan(120);
});

it("keeps independently valid discovery candidates when another proposed topic is malformed", async () => {
  const { checkedCandidates } = await import(
    "../scripts/editorial/learning-discovery"
  );
  const { z } = await import("zod");
  const shape = z.object({
    title: z.string().min(8),
    band: z.enum(["גן 2–3", "אקדמיה"]),
  });
  const good = { title: "הצעת פעילות עם הוראות", band: "גן 2–3" };
  expect(
    checkedCandidates(shape, { topics: [{ title: "", band: "א" }, good] }, 7),
  ).toEqual([good]);
});

it("repairs a held printed answer only after blind solving it, retains the old private key and keeps its public URL", async () => {
  const { historicalCheckKey } = await import(
    "../scripts/editorial/numeric-backfill"
  );
  const { repairEarlierPaper } = await import(
    "../scripts/editorial/repair-print"
  );
  const worksheet = {
    slug: "test-repair-paper",
    topic: "weighted-grade",
    title: "בדיקת תרומה לציון משוקלל",
    intro: "התרגיל בוחן כיצד ציון של רכיב אחד תורם לממוצע המורכב מכמה רכיבים.",
    method:
      "לצורך התרגיל שני רכיבים שווי משקל. כל רכיב תורם מחצית מהציון שלו לציון הסופי. חשבו לפי הציונים הניתנים בכל שאלה.",
    preview: "מהי התרומה של רכיב שציונו 80, בנקודות?",
    band: "אקדמיה",
    level: "יישום",
  };
  const tasks = [
    {
      prompt: worksheet.preview,
      answer: "40",
      why: "המשקל הוא מחצית ולכן שמונים נקודות תורמות ארבעים נקודות לציון הסופי.",
    },
    {
      prompt: "הרכיבים קיבלו 80 ו־60. מהו הציון המשוקלל בנקודות?",
      answer: "70",
      why: "התרומות הן ארבעים ושלושים נקודות, וסכומן שבעים נקודות.",
    },
    {
      prompt: "הרכיב הראשון עלה מ־80 ל־86. בכמה נקודות השתנה הציון הסופי?",
      answer: "3",
      why: "שש נקודות נוספו לרכיב אחד שמשקלו מחצית ולכן לציון הסופי נוספו שלוש.",
    },
  ];
  const old = tasks.map((t, i) => (i === 2 ? { ...t, answer: "6" } : t));
  const key = historicalCheckKey({ worksheet, tasks: old });
  const report =
    "The three computations were independently reconstructed from the published values and equal weights.";
  const replies = [
    { ...worksheet, tasks },
    {
      ready: true,
      distinct: true,
      selfContained: true,
      one: "40",
      two: "70",
      three: "3",
      oneCalc: "80 2 /",
      twoCalc: "80 60 + 2 /",
      threeCalc: "86 80 - 2 /",
      report,
    },
    { correct: true, report },
  ];
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  vi.stubEnv("KITA_EDITORIAL_MODEL", "on");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: { content: JSON.stringify(replies.shift()) },
          },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 100 },
      }),
    ),
  );
  try {
    await db.editorialPrintable.create({
      data: {
        slug: worksheet.slug,
        topic: worksheet.topic,
        purpose: "test-correction",
        worksheet,
        answers: old,
        proof: { test: true },
      },
    });
    await db.editorialOpportunity.create({
      data: {
        key,
        source: "/worksheets/" + worksheet.slug,
        canonical: "/worksheets/" + worksheet.slug,
        query: worksheet.title,
        cluster: "historical-numerical-review",
        state: "HOLD",
        reason: "Unresolved independent arithmetic verification",
      },
    });
    expect(await repairEarlierPaper(db)).toBe(true);
    expect(
      (await db.editorialOpportunity.findUnique({ where: { key } }))?.state,
    ).toBe("CORRECTED");
    const fixed = await db.editorialPrintable.findUniqueOrThrow({
      where: { slug: worksheet.slug },
    });
    expect(fixed.answers).toEqual(tasks);
    expect(fixed.proof).toMatchObject({
      pages: 2,
      arithmetic: ["80 2 /", "80 60 + 2 /", "86 80 - 2 /"],
    });
    expect(
      (
        await db.editorialLearningDraft.findUnique({
          where: { key: "original-" + key },
        })
      )?.draft,
    ).toMatchObject({ tasks: old });
    expect(replies).toHaveLength(0);
  } finally {
    await db.editorialLearningDraft.deleteMany({
      where: { key: { in: ["original-" + key, "repair-" + key] } },
    });
    await db.editorialPrintable.deleteMany({ where: { slug: worksheet.slug } });
    await db.editorialOpportunity.deleteMany({ where: { key } });
    await db.editorialCharge.deleteMany({ where: { task: "repair-" + key } });
  }
});
