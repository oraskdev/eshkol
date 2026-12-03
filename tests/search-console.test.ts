import { generateKeyPairSync, verify } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import {
  collectSearchRows,
  searchConsole,
} from "../src/lib/editorial/search-console";
const origin = "https://kitaalef.com";
const paths = new Set(["/learn/median", "/tools/median"]);
const group = (path: string) => path.split("/")[1];
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("does not call Google without operator credentials", async () => {
  vi.stubEnv("KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT", "");
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect(await searchConsole(paths, group)).toEqual({ status: "unconfigured" });
  expect(fetcher).not.toHaveBeenCalled();
});
it("ignores private paths, foreign hosts, search URLs and out-of-registry queries", () => {
  const keys = (path: string, term: string) => ({
    keys: [path, term],
    position: 4,
    impressions: 10,
    clicks: 2,
  });
  const rows = [
    keys(origin + "/learn/median", "median"),
    keys(origin + "/tools/median", "median"),
    keys(origin + "/learn/median", "someone's name"),
    keys(origin + "/admin", "median"),
    keys("https://example.org/learn/median", "median"),
    keys(origin + "/learn/median?q=a", "median"),
  ];
  const metrics = collectSearchRows(
    rows,
    "queries",
    paths,
    new Map([["median", "KW1"]]),
    group,
  );
  expect(metrics.multiple).toEqual([
    {
      keyword: "KW1",
      paths: [
        ["/learn/median", 10],
        ["/tools/median", 10],
      ],
    },
  ]);
});
it("uses a signed read-only assertion, aggregates real rows and inspects only an eligible public URL", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  vi.stubEnv(
    "KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT",
    JSON.stringify({
      client_email: "qa@fixture.iam.gserviceaccount.com",
      private_key: privateKey
        .export({ format: "pem", type: "pkcs8" })
        .toString(),
    }),
  );
  vi.stubEnv("KITA_SEARCH_CONSOLE_PROPERTY", "sc-domain:kitaalef.com");
  let inspections = 0;
  const fetcher = vi.fn(async (url: string, options: RequestInit) => {
    if (url.includes("oauth2.googleapis.com")) {
      const assertion = (options.body as URLSearchParams)
        .get("assertion")!
        .split(".");
      expect(
        verify(
          "RSA-SHA256",
          Buffer.from(assertion.slice(0, 2).join(".")),
          publicKey,
          Buffer.from(assertion[2], "base64url"),
        ),
      ).toBe(true);
      expect(
        JSON.parse(Buffer.from(assertion[1], "base64url").toString()).scope,
      ).toBe("https://www.googleapis.com/auth/webmasters.readonly");
      return Response.json({ access_token: "local-fixture" });
    }
    if (url.endsWith("index:inspect")) {
      inspections++;
      expect(JSON.parse(String(options.body)).inspectionUrl).toBe(
        origin + "/learn/median",
      );
      return Response.json({
        inspectionResult: {
          indexStatusResult: { verdict: "PASS", coverageState: "Indexed" },
        },
      });
    }
    if (url.endsWith("/sitemaps"))
      return Response.json({
        sitemap: [{ path: origin + "/sitemap.xml", errors: "0" }],
      });
    return Response.json({
      rows: [
        {
          keys: [origin + "/learn/median"],
          clicks: 2,
          impressions: 10,
          position: 4,
        },
      ],
    });
  });
  vi.stubGlobal("fetch", fetcher);
  const report = await searchConsole(paths, group, "/learn/median");
  expect(report).toMatchObject({
    status: "available",
    totals: [{ path: "learn", clicks: 2, impressions: 10, positionSum: 40 }],
    inspection: { verdict: "PASS" },
    maps: [{ errors: "0" }],
  });
  await searchConsole(paths, group, "/admin");
  expect(inspections).toBe(1);
});
