import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The editorial runner gets an allow-listed environment. Jobs that need a key silently skip when it is
// missing, so the keys of every job registered in runner.ts must be forwarded by serve.mjs.
describe("serve.mjs runner environment", () => {
  const serve = readFileSync("scripts/serve.mjs", "utf8");
  const radar = serve.slice(serve.indexOf("function startRadar"), serve.indexOf("function startWriter"));

  it("forwards the Search Console keys to the runner (sitemap resubmit + SEO coverage)", () => {
    expect(radar).toContain('"GSC_SERVICE_ACCOUNT_JSON"');
    expect(radar).toContain('"GSC_SITE_URL"');
  });

  it("does not hand the Search Console key to the writer process, which does not need it", () => {
    const writer = serve.slice(serve.indexOf("function startWriter"));
    expect(writer).not.toContain('"GSC_SERVICE_ACCOUNT_JSON"');
  });
});

describe("serve.mjs web server", () => {
  it("keeps idle proxy connections open well past Node's 5-second default", () => {
    const serve = readFileSync("scripts/serve.mjs", "utf8");
    expect(serve).toContain('"start", "--keepAliveTimeout", KEEP_ALIVE_MS]');
    expect(Number(serve.match(/KEEP_ALIVE_MS = "(\d+)"/)?.[1])).toBeGreaterThanOrEqual(70_000);
  });
});
