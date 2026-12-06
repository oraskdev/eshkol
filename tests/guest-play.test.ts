import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  learningEvent: { create: vi.fn() },
  learningItem: { upsert: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/editorial/read", () => ({ publicationAction: async () => null }));
vi.mock("@/lib/learning/access", async (load) => ({
  ...(await load<typeof import("@/lib/learning/access")>()),
  learner: async () => null,
}));

const call = async (body: unknown) => {
  const { POST } = await import("@/app/api/learning/action/route");
  const res = await POST(
    new Request("https://kitaalef.com/api/learning/action", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, body: await res.json() };
};

describe("guest play of public activity games", () => {
  beforeEach(() => {
    vi.stubEnv("AUTH_SECRET", "test-secret-for-guest-play-0123456789");
    db.learningEvent.create.mockClear();
    db.learningItem.upsert.mockClear();
  });

  it("starts the graduation quiz without an account and stores nothing", async () => {
    const r = await call({ slug: "sixth-grade-graduation-quiz", action: "play" });
    expect(r.status).toBe(200);
    expect(r.body.prompt).toBeTruthy();
    expect(r.body.challenge).toBeTruthy();
    const next = await call({
      slug: "sixth-grade-graduation-quiz",
      action: "play",
      challenge: r.body.challenge,
      value: r.body.options[0],
    });
    expect(next.status).toBe(200);
    expect(db.learningEvent.create).not.toHaveBeenCalled();
    expect(db.learningItem.upsert).not.toHaveBeenCalled();
  });

  it("starts the memory game without an account", async () => {
    const r = await call({ slug: "first-grade-app", action: "play" });
    expect(r.status).toBe(200);
    expect(db.learningEvent.create).not.toHaveBeenCalled();
  });

  it("still requires an account for every other action", async () => {
    expect((await call({ slug: "sixth-grade-graduation-quiz", action: "save" })).status).toBe(401);
    expect((await call({ slug: "game-water-jugs", action: "play" })).status).toBe(401);
    expect((await call({ nope: 1 })).status).toBe(401);
  });
});
