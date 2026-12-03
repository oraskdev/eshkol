import { afterAll, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/db";
import { changePlan, readPlan, planOperation } from "../src/lib/learning/plan";
import { assessOpportunities } from "../scripts/editorial/opportunities";
import mappings from "../content/seo/mappings.json";
afterAll(() => prisma.$disconnect());
it("rejects a normalized but impossible calendar date", () => {
  expect(
    planOperation.safeParse({
      op: "plan",
      slug: "median",
      folder: "Math",
      profileId: null,
      date: "2027-02-30",
    }).success,
  ).toBe(false);
});
it("keeps family aliases, saved folders and completion private under concurrent writes and deletion", async () => {
  const a = await prisma.learningAccount.create({
    data: { email: randomUUID() + "@example.invalid" },
  });
  const b = await prisma.learningAccount.create({
    data: { email: randomUUID() + "@example.invalid" },
  });
  const snapshot = async () =>
    readPlan(
      (await prisma.learningPlan.findUnique({ where: { accountId: a.id } }))
        ?.data,
    );
  try {
    await Promise.all(
      ["A", "B"].map((label) =>
        changePlan(a.id, { op: "add-profile", label, grade: "גן" }),
      ),
    );
    expect((await snapshot()).profiles.length).toBe(2);
    const id = (await snapshot()).profiles[0].id;
    expect(await changePlan(b.id, { op: "remove-profile", id })).toBe(404);
    const request = {
      op: "plan" as const,
      slug: "median",
      folder: "Friday",
      profileId: id,
      date: "2027-03-10",
    };
    expect(await changePlan(a.id, request)).toBe(404);
    await prisma.learningItem.create({
      data: { accountId: a.id, slug: "median", saved: true },
    });
    expect(
      await Promise.all([changePlan(a.id, request), changePlan(a.id, request)]),
    ).toEqual([200, 200]);
    expect((await snapshot()).entries).toHaveLength(1);
    const entry = (await snapshot()).entries[0];
    expect(
      await changePlan(b.id, { op: "complete", id: entry.id, done: true }),
    ).toBe(404);
    expect(
      await changePlan(a.id, { op: "complete", id: entry.id, done: true }),
    ).toBe(200);
    expect(await changePlan(a.id, { op: "remove-profile", id })).toBe(200);
    expect((await snapshot()).entries[0]).toMatchObject({
      done: true,
      profileId: null,
      folder: "Friday",
      date: "2027-03-10",
    });
  } finally {
    await prisma.learningAccount.deleteMany({
      where: { id: { in: [a.id, b.id] } },
    });
  }
  expect(await prisma.learningPlan.count({ where: { accountId: a.id } })).toBe(
    0,
  );
});
it("applies the mapped keyword revision even when a previous inventory was assessed today", async () => {
  const now = new Date();
  await prisma.editorialOpportunity.deleteMany({
    where: { cluster: "assessment" },
  });
  await prisma.editorialOpportunity.upsert({
    where: { key: "KW0001" },
    create: {
      key: "KW0001",
      cluster: "learning",
      query: "sample",
      reason: "previous",
      source: "old",
      state: "NEEDS_EVIDENCE",
      assessedAt: now,
    },
    update: { assessedAt: now },
  });
  expect(await assessOpportunities(prisma, now)).toBe(824);
  expect(
    await prisma.editorialOpportunity.count({
      where: { key: { in: Object.keys(mappings) }, state: "MAPPED" },
    }),
  ).toBe(Object.keys(mappings).length);
  expect(await assessOpportunities(prisma, now)).toBe(0);
});
it("shares quiz questions by expiring code, hides answers and other accounts, grades exactly once", async () => {
  const { assignmentOperation, performAssignment } = await import(
    "../src/lib/learning/assignments"
  );
  const a = await prisma.learningAccount.create({
    data: { email: randomUUID() + "@example.invalid", verifiedAt: new Date() },
  });
  const b = await prisma.learningAccount.create({
    data: { email: randomUUID() + "@example.invalid" },
  });
  try {
    expect(
      assignmentOperation.safeParse({
        op: "create",
        title: "Sample",
        topics: ["bogus"],
      }).success,
    ).toBe(false);
    const create = {
      op: "create" as const,
      title: "Synthetic practice",
      topics: ["clock-midnight", "fraction-benchmark"],
    };
    expect((await performAssignment(b, create)).status).toBe(403);
    const made = await performAssignment(a, create);
    expect(made.status).toBe(200);
    const { code } = made.body as { code: string };
    const open = await performAssignment(b, { op: "open", code });
    const questions = (open.body as { questions: { options: string[] }[] })
      .questions;
    expect(questions).toHaveLength(2);
    expect(Object.keys(questions[0]).sort()).toEqual(["options", "prompt"]);
    const choices = [
      questions[0].options.indexOf("10"),
      questions[1].options.indexOf("שש חלקי שתים עשרה"),
    ];
    expect(choices.every((i) => i >= 0)).toBe(true);
    const submitted = await performAssignment(b, {
      op: "submit",
      code,
      choices,
    });
    expect(submitted.body).toMatchObject({ result: { score: 2, total: 2 } });
    expect(
      (await performAssignment(b, { op: "submit", code, choices: [0, 0] }))
        .body,
    ).toMatchObject({ result: { score: 2, total: 2 } });
    expect(
      await prisma.learningAttempt.count({ where: { assignmentCode: code } }),
    ).toBe(1);
    expect((await performAssignment(b, { op: "close", code })).status).toBe(
      404,
    );
    expect((await performAssignment(a, { op: "close", code })).status).toBe(
      200,
    );
    expect((await performAssignment(b, { op: "open", code })).status).toBe(404);
  } finally {
    await prisma.learningAccount.deleteMany({
      where: { id: { in: [a.id, b.id] } },
    });
  }
});
it("keeps an original community exercise private until a qualified editor approves the rights and content checks", async () => {
  const { submitContribution, decideContribution } = await import(
    "../src/lib/learning/contributions"
  );
  const a = await prisma.learningAccount.create({
    data: { email: randomUUID() + "@example.invalid", verifiedAt: new Date() },
  });
  const material = {
    title: "פעילות דוגמה מבודדת",
    credit: "צוות בדיקה",
    intro: "נבחר סדרת מדידות קצרה ונברר איך מסדרים אותה כדי לבדוק חציון.",
    method: "מסדרים חמישה ערכים בסדר עולה ומחפשים את המספר שבאמצע הסדרה.",
    example: "בסדרה שתיים, ארבע, שש, שמונה ועשר המספר האמצעי הוא שש.",
    check: "מבקשים להסביר מדוע שתי תצפיות נמצאות מכל צד של הערך המרכזי.",
    resource: "median",
  };
  let slug = "";
  try {
    expect(await submitContribution(a, material, false)).toBe(403);
    expect(await submitContribution(a, material, true)).toBe(201);
    const c = await prisma.learningContribution.findFirstOrThrow({
      where: { ownerId: a.id },
    });
    slug = "community-" + c.id;
    expect(await prisma.publication.findUnique({ where: { slug } })).toBe(null);
    expect(
      await decideContribution(c.id, "fixture-editor", "approve", false),
    ).toBe(false);
    expect(
      await decideContribution(c.id, "fixture-editor", "approve", true),
    ).toBe(true);
    expect(
      await decideContribution(c.id, "fixture-editor", "approve", true),
    ).toBe(false);
    expect(
      await prisma.publication.findUnique({ where: { slug } }),
    ).toMatchObject({
      status: "PUBLISHED",
      channel: "magazine",
      title: material.title,
    });
  } finally {
    if (slug) {
      await prisma.editorialRevision.deleteMany({ where: { slug } });
      await prisma.publication.deleteMany({ where: { slug } });
    }
    await prisma.learningAccount.delete({ where: { id: a.id } });
  }
});
