import { describe, expect, it } from "vitest";
import { clampScore, computeReward } from "@/lib/games/rewards";
import { GAMES, ZONES } from "@/lib/games/registry";
import { GAME_LOADERS } from "@/games/loaders";
import { addXp, applyAction, decayStats, moodOf, sanitizePetName, STAT_FLOOR, stageFor } from "@/lib/pet";
import { generateInviteCode, isInviteCodeShape, normalizeInviteCode } from "@/lib/invite";
import { activeRoleOf, canAccessZone, canManageChild, homeFor } from "@/lib/auth/permissions";
import { sign, unsign, hashToken } from "@/lib/auth/tokens";
import { sniffImageMime, validateUpload, MAX_UPLOAD_BYTES } from "@/lib/upload";
import { sanitizeChildText } from "@/lib/ai/safety";
import { ACHIEVEMENTS, earnedAchievementKeys, type ChildStats } from "@/lib/achievements";
import { daysUntilBirthday, isBirthdayToday, nextStreak, parseDateInput } from "@/lib/dates";
import { parseRoster } from "@/lib/seed-content";
import { defaultAvatar, parseAvatarConfig } from "@/lib/avatar/config";
import { visibleAvatar } from "@/lib/display";
import { joinDicta, maskNames, needsNikud, restoreQuotes, sameText, unmaskNames } from "@/lib/nikud";
import { failureLimited, rateLimit, recordFailure, resetRateLimits } from "@/lib/rate-limit";

describe("game rewards", () => {
  it("always gives at least one star and scales with score", () => {
    expect(computeReward("easy", 0, 10).stars).toBe(1);
    expect(computeReward("easy", 5, 10).stars).toBe(2);
    expect(computeReward("easy", 9, 10).stars).toBe(3);
  });
  it("pays more coins on harder levels", () => {
    expect(computeReward("hard", 10, 10).coins).toBeGreaterThan(computeReward("easy", 10, 10).coins);
  });
  it("clamps tampered scores", () => {
    expect(clampScore(9999, 8)).toEqual({ score: 8, maxScore: 8 });
    expect(clampScore(-5, 8).score).toBe(0);
    expect(clampScore(NaN, NaN)).toEqual({ score: 0, maxScore: 1 });
    expect(computeReward("easy", 1e9, 5).stars).toBe(3);
  });
});

describe("game registry", () => {
  it("has 25 playable games and a loader for every one of them", () => {
    const playable = GAMES.filter((g) => g.playable);
    expect(playable).toHaveLength(25);
    expect(GAMES).toHaveLength(25);
    expect(Object.keys(GAME_LOADERS).sort()).toEqual(playable.map((g) => g.slug).sort());
    expect(new Set(GAMES.map((g) => g.slug)).size).toBe(GAMES.length);
  });
  it("every zone has at least one playable game", () => {
    expect(ZONES).toHaveLength(8);
    for (const z of ZONES) expect(GAMES.some((g) => g.zone === z.key && g.playable)).toBe(true);
  });
});

describe("virtual pet", () => {
  const full = { hunger: 90, happiness: 90, energy: 90, cleanliness: 90 };
  it("never punishes absence: stats stop at the floor", () => {
    const after = decayStats(full, new Date(0), new Date(1000 * 3600 * 24 * 30));
    expect(Object.values(after).every((v) => v === STAT_FLOOR)).toBe(true);
    expect(moodOf(after).textHe).not.toMatch(/עצוב|רעב|חולה/);
  });
  it("actions raise stats and give XP only when needed", () => {
    const hungry = { ...full, hunger: 40 };
    const fed = applyAction(hungry, "feed");
    expect(fed.stats.hunger).toBe(70);
    expect(fed.xp).toBe(5);
    expect(applyAction({ ...full, hunger: 100 }, "feed").xp).toBe(0);
    expect(applyAction(full, "play").stats.energy).toBeGreaterThanOrEqual(STAT_FLOOR);
  });
  it("levels up and evolves", () => {
    const r = addXp(1, 45, 10);
    expect(r).toMatchObject({ level: 2, leveledUp: true });
    expect(stageFor(1)).toBe("baby");
    expect(stageFor(3)).toBe("kid");
    expect(stageFor(7)).toBe("champion");
  });
  it("sanitises names", () => {
    expect(sanitizePetName("  <b>ענבי</b>!!  ")).toBe("bענביb");
    expect(sanitizePetName("x".repeat(50))).toHaveLength(14);
  });
});

describe("invite codes", () => {
  it("generates well-formed, unambiguous codes", () => {
    for (let i = 0; i < 200; i++) {
      const c = generateInviteCode();
      expect(isInviteCodeShape(c)).toBe(true);
      expect(c.slice(3)).not.toMatch(/[01OIL]/);
    }
  });
  it("normalises what parents type", () => {
    expect(normalizeInviteCode(" a1 k7qm x3rd ")).toBe("A1-K7QM-X3RD");
    expect(normalizeInviteCode("a1-k7qm-x3rd")).toBe("A1-K7QM-X3RD");
    expect(isInviteCodeShape(normalizeInviteCode("hello"))).toBe(false);
  });
});

describe("permissions", () => {
  it("guards zones by active role", () => {
    expect(canAccessZone("PARENT", "admin")).toBe(false);
    expect(canAccessZone("PARENT", "teacher")).toBe(false);
    expect(canAccessZone("TEACHER", "admin")).toBe(false);
    expect(canAccessZone("TEACHER", "parent")).toBe(false);
    expect(canAccessZone("ADMIN", "admin")).toBe(true);
    expect(canAccessZone("PARENT", "parent")).toBe(true);
  });
  it("child mode locks every grown-up zone", () => {
    for (const role of ["PARENT", "ADMIN", "TEACHER"] as const) {
      const active = activeRoleOf(role, true);
      expect(active).toBe("CHILD_VIEW");
      expect(canAccessZone(active, "parent")).toBe(false);
      expect(canAccessZone(active, "admin")).toBe(false);
      expect(canAccessZone(active, "teacher")).toBe(false);
      expect(canAccessZone(active, "world")).toBe(true);
      expect(homeFor(active)).toBe("/world");
    }
  });
  it("a parent manages only their own child", () => {
    const parent = { role: "PARENT" as const, parentProfileId: "p1" };
    expect(canManageChild(parent, { parentId: "p1" })).toBe(true);
    expect(canManageChild(parent, { parentId: "p2" })).toBe(false);
    expect(canManageChild(parent, { parentId: null })).toBe(false);
    expect(canManageChild({ role: "PARENT", parentProfileId: null }, { parentId: null })).toBe(false);
    expect(canManageChild({ role: "TEACHER", parentProfileId: null }, { parentId: "p1" })).toBe(false);
    expect(canManageChild({ role: "ADMIN", parentProfileId: null }, { parentId: "p1" })).toBe(true);
  });
});

describe("tokens", () => {
  it("signs and rejects tampering", () => {
    const s = sign("invite123:999");
    expect(unsign(s)).toBe("invite123:999");
    expect(unsign(s.replace("invite123", "invite124"))).toBeNull();
    expect(unsign("garbage")).toBeNull();
    expect(unsign(undefined)).toBeNull();
    expect(hashToken("a")).not.toBe(hashToken("b"));
  });
});

describe("upload validation", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  it("detects real image types from magic bytes", () => {
    expect(sniffImageMime(jpeg)).toBe("image/jpeg");
    expect(sniffImageMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe("image/png");
    expect(sniffImageMime(new TextEncoder().encode("RIFFxxxxWEBPVP8 "))).toBe("image/webp");
  });
  it("rejects disguised, empty and oversized files", () => {
    expect(validateUpload(new TextEncoder().encode("<svg onload=alert(1)>...."))).toEqual({ ok: false, error: "bad_type" });
    expect(validateUpload(new TextEncoder().encode("GIF89a.............."))).toEqual({ ok: false, error: "bad_type" });
    expect(validateUpload(new Uint8Array(0))).toEqual({ ok: false, error: "empty" });
    const big = new Uint8Array(MAX_UPLOAD_BYTES + 1);
    big.set(jpeg);
    expect(validateUpload(big)).toEqual({ ok: false, error: "too_large" });
  });
});

describe("child-safe text filter", () => {
  it("passes a friendly story", () => {
    expect(sanitizeChildText("היה היה ילד שאהב ענבים. הוא שיתף את כל החברים.").ok).toBe(true);
  });
  it("strips links, mails, phones and markup", () => {
    const r = sanitizeChildText("**שלום** <b>ילדים</b> בקרו ב https://evil.example/x או כתבו ל a@b.co או 050-1234567");
    expect(r.text).not.toMatch(/https|@|050|<b>|\*/);
    expect(r.reasons.length).toBeGreaterThanOrEqual(3);
  });
  it("blocks unsuitable words", () => {
    expect(sanitizeChildText("הדרקון רצח את כולם").ok).toBe(false);
    expect(sanitizeChildText("he had a gun").ok).toBe(false);
    expect(sanitizeChildText("").ok).toBe(false);
  });
});

describe("achievements", () => {
  const base: ChildStats = { logins: 0, gamesPlayed: 0, distinctGames: 0, missionsDone: 0, storiesRead: 0, petHatched: false, petActions: 0, streakDays: 0, isBirthdayToday: false, bestStars: {}, paintDone: false };
  it("awards nothing for nothing", () => expect(earnedAchievementKeys(base)).toEqual([]));
  it("awards by thresholds", () => {
    const keys = earnedAchievementKeys({ ...base, logins: 1, gamesPlayed: 5, distinctGames: 5, storiesRead: 1, petHatched: true, bestStars: { "math-monsters": 3 } });
    expect(keys).toEqual(expect.arrayContaining(["first_login", "first_game", "games_5", "explorer", "reader_1", "pet_hatch", "math_star"]));
    expect(keys).not.toContain("games_20");
  });
  it("never auto-awards teacher badges, and every auto key exists in the catalogue", () => {
    const all = earnedAchievementKeys({ ...base, logins: 9, gamesPlayed: 99, distinctGames: 9, missionsDone: 9, storiesRead: 99, petHatched: true, petActions: 99, streakDays: 9, isBirthdayToday: true, bestStars: { "math-monsters": 3, "letter-catcher": 3 }, paintDone: true });
    const manual = ACHIEVEMENTS.filter((a) => a.isManual).map((a) => a.key);
    for (const m of manual) expect(all).not.toContain(m);
    expect(all.sort()).toEqual(ACHIEVEMENTS.filter((a) => !a.isManual).map((a) => a.key).sort());
  });
});

describe("dates", () => {
  it("handles birthdays in Israel time", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    expect(isBirthdayToday(new Date("2020-11-29T00:00:00Z"), now)).toBe(true);
    expect(isBirthdayToday(new Date("2020-11-30T00:00:00Z"), now)).toBe(false);
    expect(daysUntilBirthday(new Date("2020-11-30T00:00:00Z"), now)).toBe(1);
    expect(daysUntilBirthday(new Date("2020-11-28T00:00:00Z"), now)).toBe(364);
    // 23:30 UTC is already the next day in Jerusalem
    expect(isBirthdayToday(new Date("2020-11-30T00:00:00Z"), new Date("2026-11-29T23:30:00Z"))).toBe(true);
  });
  it("keeps a soft streak", () => {
    const now = new Date("2026-11-29T12:00:00Z");
    expect(nextStreak(null, 0, now)).toBe(1);
    expect(nextStreak(new Date("2026-11-28T00:00:00Z"), 4, now)).toBe(5);
    expect(nextStreak(new Date("2026-11-29T00:00:00Z"), 4, now)).toBe(4);
    expect(nextStreak(new Date("2026-11-20T00:00:00Z"), 4, now)).toBe(1);
  });
  it("parses date inputs strictly", () => {
    expect(parseDateInput("2020-02-30")?.toISOString().slice(0, 10)).toBeDefined();
    expect(parseDateInput("30/02/2020")).toBeNull();
    expect(parseDateInput("")).toBeNull();
  });
});

describe("roster import", () => {
  it("accepts class-list formats", () => {
    expect(parseRoster("כהן, דנה\nלוי\tיואב\n\n  נועה  ")).toEqual([
      { lastName: "כהן", firstName: "דנה" },
      { lastName: "לוי", firstName: "יואב" },
      { firstName: "נועה", lastName: null },
    ]);
  });
});

describe("avatars", () => {
  it("default avatar is deterministic and valid", () => {
    expect(defaultAvatar("abc")).toEqual(defaultAvatar("abc"));
    expect(parseAvatarConfig({ skin: 999, hair: -1, hairColor: "2", eyes: 1.5, glasses: "true" }, "x")).toEqual({ skin: 0, hair: 0, hairColor: 2, eyes: 0, glasses: true });
  });
  it("hides a customised avatar from other families without consent", () => {
    const child = { id: "kid1", avatarConfig: { skin: 5, hair: 6, hairColor: 5, eyes: 3, glasses: true }, sharedDisplay: false };
    const custom = parseAvatarConfig(child.avatarConfig, child.id);
    expect(visibleAvatar(child, true)).toEqual(custom);
    expect(visibleAvatar(child, false)).toEqual(defaultAvatar("kid1"));
    expect(visibleAvatar({ ...child, sharedDisplay: true }, false)).toEqual(custom);
  });
});

describe("nikud", () => {
  it("joins provider tokens and strips markers", () => {
    expect(joinDicta([{ word: "במשחק", sep: false, options: ["בְּ|מִשְׂחָק"] }, { word: "! ", sep: true }, { word: "abc", sep: false, options: [] }])).toBe("בְּמִשְׂחָק! abc");
  });
  it("accepts added marks / dropped helper letters, rejects changed text", () => {
    expect(sameText("כיתה", "כִּתָּה")).toBe(true);
    expect(sameText("שלום", "שָׁלוֹם")).toBe(true);
    expect(sameText("שלום", "להתראות")).toBe(false);
    expect(sameText("שלום ילדים", "שָׁלוֹם")).toBe(false);
  });
  it("restores Hebrew quote marks and skips non-Hebrew / already vocalised text", () => {
    expect(restoreQuotes("כיתה א׳", "כִּתָּה א'")).toBe("כִּתָּה א׳");
    expect(needsNikud("hello 123")).toBe(false);
    expect(needsNikud("שָׁלוֹם")).toBe(false);
    expect(needsNikud("שלום")).toBe(true);
  });
});

describe("nikud name masking", () => {
  it("never lets a personal name reach the vocaliser, and restores it afterwards", () => {
    const names = ["דנה", "יואב"];
    const src = "שלום דנה! ברכה לדנה ומיואב, דנהלה נשארת.";
    const m = maskNames(src, names);
    expect(m.text).not.toMatch(/דנה(?!לה)|יואב/);
    expect(m.text).toContain("דנהלה"); // a longer word that merely starts with a name is untouched
    expect(unmaskNames(m.text, m.names)).toBe(src);
    expect(maskNames("אין כאן שמות", names)).toEqual({ text: "אין כאן שמות", names: [] });
  });
});

describe("guided tour", () => {
  it("every stop links into the child world and its screenshots are stored outside public", async () => {
    const { TOUR } = await import("@/lib/tour");
    const { existsSync } = await import("node:fs");
    expect(TOUR.length).toBeGreaterThanOrEqual(6);
    for (const t of TOUR) {
      expect(t.href.startsWith("/world/")).toBe(true);
      if (t.shot) {
        expect(existsSync("assets" + t.shot)).toBe(true);
        expect(existsSync("public" + t.shot)).toBe(false);
      }
    }
  });
});

describe("visitor tracking", () => {
  it("hashes visitors irreversibly and rotates them daily", async () => {
    const { visitorHash } = await import("@/lib/visitors");
    const a = visitorHash("1.2.3.4", "UA", "2026-11-29", "s");
    expect(a).toBe(visitorHash("1.2.3.4", "UA", "2026-11-29", "s"));
    expect(a).not.toBe(visitorHash("1.2.3.4", "UA", "2026-11-30", "s"));
    expect(a).not.toBe(visitorHash("1.2.3.5", "UA", "2026-11-29", "s"));
    expect(a).not.toContain("1.2.3.4");
  });
  it("cleans paths and referrers, detects bots and devices", async () => {
    const { cleanPath, cleanReferrer, deviceOf, isBot } = await import("@/lib/visitors");
    expect(cleanPath("/reset?token=SECRET")).toBe("/reset");
    expect(cleanPath("/world/stories/cmx25qyug000j7ddcvb0j415q")).toBe("/world/stories/:id");
    expect(cleanPath("/api/files/photo/x")).toBeNull();
    expect(cleanPath("https://evil.example/")).toBeNull();
    expect(cleanReferrer("https://www.google.com/search?q=secret", "kitaalef.com")).toBe("google.com");
    expect(cleanReferrer("https://kitaalef.com/login", "kitaalef.com")).toBeNull();
    expect(cleanReferrer("not a url", "kitaalef.com")).toBeNull();
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile Safari")).toBe(false);
    expect(deviceOf("Mozilla/5.0 (iPhone) Mobile")).toBe("mobile");
    expect(deviceOf("Mozilla/5.0 (iPad)")).toBe("tablet");
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0)")).toBe("desktop");
  });
});

describe("inbox", () => {
  it("verifies signed webhooks and rejects forged, stale or unsigned ones", async () => {
    const { verifyWebhook } = await import("@/lib/inbox");
    const { createHmac } = await import("node:crypto");
    const key = Buffer.from("super-secret-key-material");
    const secret = "whsec_" + key.toString("base64");
    const now = 1_800_000_000_000;
    const ts = String(now / 1000);
    const body = '{"type":"email.received"}';
    const sig = "v1," + createHmac("sha256", key).update(`msg_1.${ts}.${body}`).digest("base64");
    const h = { id: "msg_1", timestamp: ts, signature: sig };
    expect(verifyWebhook(secret, h, body, now)).toBe(true);
    expect(verifyWebhook(secret, { ...h, signature: "v1,AAAA " + sig }, body, now)).toBe(true); // key rotation: any match
    expect(verifyWebhook(secret, h, body + " ", now)).toBe(false);
    expect(verifyWebhook("whsec_" + Buffer.from("other").toString("base64"), h, body, now)).toBe(false);
    expect(verifyWebhook(secret, h, body, now + 6 * 60_000)).toBe(false);
    expect(verifyWebhook(secret, { ...h, signature: null }, body, now)).toBe(false);
    expect(verifyWebhook("", h, body, now)).toBe(false);
  });
  it("threads by sender + subject, parses addresses and keeps only our own recipients", async () => {
    const { baseSubject, cleanLocalPart, htmlToText, isValidEmail, ownRecipient, parseAddress, replySubject, threadKeyOf } = await import("@/lib/inbox");
    expect(parseAddress('"Dana Cohen" <Dana@Example.com>')).toEqual({ name: "Dana Cohen", address: "dana@example.com" });
    expect(parseAddress("x@y.co")).toEqual({ name: null, address: "x@y.co" });
    expect(baseSubject("Re: RE: Fwd: שאלה")).toBe("שאלה");
    expect(threadKeyOf("A@b.co", "Re: שאלה")).toBe(threadKeyOf("a@b.co", "שאלה"));
    expect(threadKeyOf("a@b.co", "שאלה")).not.toBe(threadKeyOf("c@b.co", "שאלה"));
    expect(replySubject("שאלה")).toBe("Re: שאלה");
    expect(replySubject("re: שאלה")).toBe("re: שאלה");
    expect(ownRecipient(["x@other.com", "Info <INFO@kitaalef.com>"], "kitaalef.com")).toBe("info@kitaalef.com");
    expect(ownRecipient(["x@other.com", "a@notkitaalef.com.evil.com"], "kitaalef.com")).toBeNull();
    expect(htmlToText("<p>שלום<br>עולם</p><script>alert(1)</script>")).toBe("שלום\nעולם");
    expect(isValidEmail("a@b.co")).toBe(true);
    expect(isValidEmail("a@b.co\nBcc: x@y.z")).toBe(false);
    expect(cleanLocalPart("In fo<>\r\n")).toBe("info");
  });
});

describe("teacher permissions", () => {
  it("teacher is view-only by default except kind badges; admin is never limited", async () => {
    const { teacherCan } = await import("@/lib/teacher-permissions");
    for (const cap of ["missions", "announcements", "celebrations", "profile"] as const) {
      expect(teacherCan("TEACHER", {}, cap)).toBe(false);
      expect(teacherCan("ADMIN", {}, cap)).toBe(true);
      expect(teacherCan("PARENT", { [`teacher.${cap}`]: "on" }, cap)).toBe(false);
    }
    expect(teacherCan("TEACHER", {}, "badges")).toBe(true);
    expect(teacherCan("TEACHER", { "teacher.badges": "off" }, "badges")).toBe(false);
    expect(teacherCan("TEACHER", { "teacher.missions": "on" }, "missions")).toBe(true);
    expect(teacherCan("TEACHER", { "teacher.missions": "yes" }, "missions")).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    resetRateLimits();
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, 0)).toBe(true);
    expect(rateLimit("k", 3, 1000, 500)).toBe(false);
    expect(rateLimit("k", 3, 1000, 1500)).toBe(true);
  });
  it("failure limiter ignores successes, so a shared school IP is never locked out by correct logins", () => {
    resetRateLimits();
    for (let i = 0; i < 500; i++) expect(failureLimited("ip", 3, 1000, 0)).toBe(false); // 500 good logins
    recordFailure("ip", 0); recordFailure("ip", 1); recordFailure("ip", 2);
    expect(failureLimited("ip", 3, 1000, 10)).toBe(true);
    expect(failureLimited("ip", 3, 1000, 1500)).toBe(false);
  });
});
