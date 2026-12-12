import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

const worker = readFileSync("public/sw.js", "utf8");
const origin = "https://kitaalef.com";

async function visit(path: string, status: number, request = {}, redirected = false) {
  const response = new Response("upstream", { status, headers: { "Retry-After": "120" } });
  Object.defineProperty(response, "redirected", { value: redirected });
  const fetch = vi.fn().mockResolvedValue(response);
  const match = vi.fn();
  const listeners: Record<string, (event: unknown) => void> = {};
  runInNewContext(worker, {
    self: { location: { origin }, addEventListener(name: string, fn: (event: unknown) => void) { listeners[name] = fn; } },
    URL, Response, Headers, fetch, caches: { match },
  });
  let result: Promise<Response> | undefined;
  listeners.fetch({
    request: { method: "GET", mode: "navigate", destination: "document", url: new URL(path, origin).href, ...request },
    respondWith(value: Promise<Response>) { result = value; },
  });
  const page = await result;
  expect(match).not.toHaveBeenCalled();
  expect(fetch.mock.calls.length).toBe(page ? 1 : 0);
  return page;
}

it("offers a manual retry with the original error status on public navigations", async () => {
  for (const status of [502, 503, 504]) for (const path of ["/", "/learn/time-share?foo=sample-value"]) {
    const page = (await visit(path, status))!;
    expect(page.status).toBe(status);
    expect(page.headers.get("Retry-After")).toBe("120");
    expect(page.headers.get("Cache-Control")).toContain("no-store");
    const html = await page.text();
    expect(html).toContain('href=""');
    expect(html).not.toMatch(/sample-value|<script|upstream/);
  }
});

it("leaves redirects, non-public URLs, special requests and other statuses alone", async () => {
  for (const path of ["/admin", "/world", "/api/learning/file", "/login", "/learn/foo/bar", "/learn/a.pdf"])
    expect(await (await visit(path, 502))?.text()).toBe("upstream");
  for (const status of [200, 401, 403, 404, 429, 500])
    expect(await (await visit("/", status))?.text()).toBe("upstream");
  expect(await (await visit("/", 502, {}, true))?.text()).toBe("upstream");
  expect(await (await visit("/", 502, { destination: "iframe" }))?.text()).toBe("upstream");
  expect(await visit("/", 502, { method: "POST" })).toBeUndefined();
  expect(await visit("/", 502, { mode: "cors" })).toBeUndefined();
  expect(await visit("https://example.org/", 502)).toBeUndefined();
});
