import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { verifyEditionRelease } from "../scripts/editorial/verify-edition-release";

const commit = "a".repeat(40);
function db() {
  return {
    editorialOpportunity: {
      findUnique: vi.fn().mockResolvedValue(null),
      createMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      updateMany: vi.fn(),
    },
  } as unknown as PrismaClient & { editorialOpportunity: Record<string, ReturnType<typeof vi.fn>> };
}
function respond(map: (path: string) => Response) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => map(new URL(url).pathname)));
}

describe("release crawl during deploy switchover", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("skips quietly when the progress API answers 502", async () => {
    vi.stubEnv("RENDER_GIT_COMMIT", commit);
    respond(() => new Response("bad gateway", { status: 502 }));
    const store = db();
    await expect(verifyEditionRelease(store)).resolves.toBeUndefined();
    expect(store.editorialOpportunity.createMany).not.toHaveBeenCalled();
  });

  it("skips quietly when the sitemap answers 502", async () => {
    vi.stubEnv("RENDER_GIT_COMMIT", commit);
    respond((path) =>
      path === "/api/editorial/progress"
        ? new Response(JSON.stringify({ release: commit }), { status: 200 })
        : new Response("bad gateway", { status: 502 }),
    );
    const store = db();
    await expect(verifyEditionRelease(store)).resolves.toBeUndefined();
    expect(store.editorialOpportunity.createMany).not.toHaveBeenCalled();
  });

  it("still reports a missing page", async () => {
    vi.stubEnv("RENDER_GIT_COMMIT", commit);
    respond(() => new Response("not found", { status: 404 }));
    await expect(verifyEditionRelease(db())).rejects.toThrow("Unavailable public route /api/editorial/progress HTTP 404");
  });
});
