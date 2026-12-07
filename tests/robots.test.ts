import { expect, it } from "vitest";
import robots from "../src/app/robots";

// Google/Bing semantics: the longest matching rule wins, Allow wins ties; "$" anchors the end.
function allowed(path: string) {
  const group = robots().rules as { userAgent: string | string[]; allow: string[]; disallow: string[] }[];
  const rules = [
    ...group[0].allow.map((v) => ["allow", v] as const),
    ...group[0].disallow.map((v) => ["disallow", v] as const),
  ];
  let best: readonly [string, string] | undefined;
  for (const [kind, v] of rules) {
    const end = v.endsWith("$");
    const body = end ? v.slice(0, -1) : v;
    const hit = end ? path === body : path.startsWith(body);
    if (hit && (!best || v.length > best[1].length || (v.length === best[1].length && kind === "allow")))
      best = [kind, v];
  }
  return best?.[0] === "allow";
}

it("lets search engines crawl the Arabic and English pages and the preview images", () => {
  for (const p of ["/", "/ar", "/en", "/ru", "/ru/learn", "/ru/russian", "/russian", "/ru/learn/x", "/ar/learn", "/en/worksheets", "/ar/learn/prism-net-area", "/en/magazine/x", "/api/learning/preview/learning-x", "/learn/x", "/sitemaps/learning.xml", "/parents", "/teachers", "/games/x", "/hanukkah", "/media/editorial/a.webp", "/terms"])
    expect(allowed(p), p).toBe(true);
});

it("keeps private and API areas blocked, in every language", () => {
  for (const p of ["/dashboard", "/admin", "/ar/admin", "/en/dashboard", "/ru/admin", "/ru/dashboard", "/api/auth/session", "/teacher", "/ar/teacher/x", "/parent", "/parent/x", "/login?next=/", "/world/birthdays", "/media/private/x", "/ru/onboarding"])
    expect(allowed(p), p).toBe(false);
});

it("stays a short file (the old allowlist grew past 300 KB)", () => {
  const r = robots().rules as { allow: string[]; disallow: string[] }[];
  expect(r[0].allow.length + r[0].disallow.length).toBeLessThan(200);
});
