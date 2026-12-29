import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { safeNext } from "../src/lib/learning/next-path";
import { addVisit, clearVisits, isContentPage, readVisits } from "../src/lib/learning/recent";
import { digestEnabled } from "../src/lib/email";
import { publicGames } from "../src/lib/learning/public-games";
import { accountDict } from "../src/lib/i18n/dict/account";
import { ALL_RU } from "../src/lib/i18n/dict";
import robots from "../src/app/robots";

afterEach(() => vi.unstubAllEnvs());

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe("where a visitor lands after signing up", () => {
  it("returns to the page they came from, with its query and anchor", () => {
    expect(safeNext("/learn/median")).toBe("/learn/median");
    expect(safeNext("/ru/russian?x=1#preschool")).toBe("/ru/russian?x=1#preschool");
  });
  it.each(["//evil.example", "/\\evil.example", "https://evil.example/learn", "javascript:alert(1)", "/a b", "/<script>", "", null, ["/learn"], "/api/learning/auth", "/join?next=/join", "/en/login", "/admin", "/" + "a".repeat(700)])(
    "never follows %j", (raw) => expect(safeNext(raw)).toBe("/dashboard"));
});

describe("continue where you left off", () => {
  it("keeps the six newest pages, newest first, without repeats", () => {
    const s = memory();
    for (const n of [1, 2, 3, 4, 5, 6, 7]) addVisit(s, { path: "/learn/l" + n, title: "L" + n });
    addVisit(s, { path: "/learn/l4", title: "L4" });
    expect(readVisits(s).map(v => v.title)).toEqual(["L4", "L7", "L6", "L5", "L3", "L2"]);
    clearVisits(s);
    expect(readVisits(s)).toEqual([]);
  });
  it("remembers only content pages and survives damaged storage", () => {
    for (const p of ["/dashboard", "/admin/growth", "/world", "/tutors", "/magazine/category/parents", "/learn"]) expect(isContentPage(p)).toBe(false);
    for (const p of ["/learn/median", "/ar/news/some-story", "/games/ten-bus", "/coloring/cat"]) expect(isContentPage(p)).toBe(true);
    const s = memory();
    s.setItem("kita_recent_v1", "{broken");
    expect(readVisits(s)).toEqual([]);
    s.setItem("kita_recent_v1", JSON.stringify([{ path: "https://evil.example", title: "x" }, { path: "/learn/median", title: "חציון" }]));
    expect(readVisits(s)).toEqual([{ path: "/learn/median", title: "חציון" }]);
    expect(readVisits(undefined)).toEqual([]);
  });
});

it("offers the weekly email only when it can really be sent", () => {
  vi.stubEnv("RESEND_API_KEY", "x"); vi.stubEnv("EMAIL_FROM", ""); vi.stubEnv("KITA_DIGEST", "");
  expect(digestEnabled()).toBe(false);
  vi.stubEnv("EMAIL_FROM", "KitaAlef <a@example.invalid>");
  expect(digestEnabled()).toBe(true);
  vi.stubEnv("KITA_DIGEST", "off");
  expect(digestEnabled()).toBe(false);
});

it("keeps the sign-up page out of search", () => {
  expect(JSON.stringify(robots())).toContain('"/join$"');
});

it("has a picture for every game", () => {
  for (const g of publicGames) {
    const file = path.join("public/game-shots", g.href.split("/").pop() + ".webp");
    expect(fs.existsSync(file) && fs.statSync(file).size > 500, file).toBe(true);
  }
});

const HEB = /"((?:[^"\\\n]|\\.)*[\u0590-\u05ff](?:[^"\\\n]|\\.)*)"/g;
const inT = /\bt\(\s*"((?:[^"\\\n]|\\.)*[\u0590-\u05ff](?:[^"\\\n]|\\.)*)"/g;
it.each(["AccountControls", "AccountPrivacy", "StudyPlan", "GroupPractice", "CommunityActivity", "StudyTimer", "SavedList", "AuthForm", "JoinPanel", "Continue"])(
  "%s speaks all four languages", (name) => {
    const text = fs.readFileSync(`src/components/learning/${name}.tsx`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const re = name === "AccountPrivacy" ? inT : HEB;
    for (const locale of ["ar", "en", "ru"] as const) {
      const d = accountDict(locale);
      expect([...text.matchAll(re)].map(m => m[1]).filter(k => !(k in d)), locale).toEqual([]);
    }
  });
it.each(["components/learning/JoinWhy.tsx", "components/learning/JoinStrip.tsx", "app/join/page.tsx", "components/learning/ToolDirectory.tsx", "components/learning/MoreItems.tsx", "app/dashboard/page.tsx"])(
  "%s is translated to Russian as well", (file) => {
    const text = fs.readFileSync("src/" + file, "utf8");
    expect([...text.matchAll(HEB)].map(m => m[1]).filter(k => !(k in ALL_RU))).toEqual([]);
  });
