import { afterAll, beforeEach, describe, expect, it } from "vitest";
import sharp from "sharp";
import { makeClass, onboard, prisma, resetDb } from "./helpers";
import { claimChildDevice, resetChildDevice, hasRequiredConsents, lookupInvite, recordConsents, redeemInvite, registerInviteMismatch, REQUIRED_CONSENTS, setSharedDisplay } from "@/lib/services/onboarding";
import { MAX_INVITE_ATTEMPTS } from "@/lib/invite";
import { canManageChild } from "@/lib/auth/permissions";
import { verifyPassword } from "@/lib/auth/password";
import { awardManualAchievement, completeMission, grantAchievements, recordGameSession, recordStoryView } from "@/lib/services/progress";
import { buyAccessory, getOrCreatePet, hatchPet, petAct } from "@/lib/services/pets";
import { saveChildPhoto } from "@/lib/services/photos";
import { createDeletionRequest, executeDeletion } from "@/lib/services/privacy";
import { storage } from "@/lib/storage";
import { createPasswordReset, resetPassword } from "@/lib/services/password-reset";
import { storyFilter } from "@/lib/world-data-core";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

describe("invite flow", () => {
  it("looks up, redeems exactly once and links the right child", async () => {
    const { children } = await makeClass();
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });

    expect(await lookupInvite("zz-zzzz-zzzz")).toMatchObject({ ok: false, reason: "invalid" });
    expect(await lookupInvite("not a code")).toMatchObject({ ok: false, reason: "invalid" });
    const found = await lookupInvite(invite.code.toLowerCase().replace(/-/g, " "));
    expect(found).toMatchObject({ ok: true, childId: children[0].id, childFirstName: "דנה" });

    const res = await redeemInvite({ inviteId: invite.id, email: "Mom@Example.com", password: "password123", displayName: "אמא" });
    expect(res.ok).toBe(true);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: "mom@example.com" }, include: { parentProfile: { include: { children: true } } } });
    expect(user.role).toBe("PARENT");
    expect(user.passwordHash).not.toContain("password123");
    expect(await verifyPassword("password123", user.passwordHash!)).toBe(true);
    expect(user.parentProfile!.children.map((c) => c.id)).toEqual([children[0].id]);

    // The code is dead now.
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: false, reason: "parent_first" });
    expect(await redeemInvite({ inviteId: invite.id, email: "other@example.com", password: "password123", displayName: "x" })).toEqual({ ok: false, reason: "invite_unavailable" });
    expect(await prisma.user.count()).toBe(1);
  });

  it("cannot be redeemed twice even concurrently", async () => {
    const { children } = await makeClass();
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });
    const results = await Promise.all(["a", "b", "c", "d"].map((n) => redeemInvite({ inviteId: invite.id, email: `${n}@example.com`, password: "password123", displayName: n })));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await prisma.user.count()).toBe(1);
  });

  it("validates e-mail, password and duplicate accounts without burning the code", async () => {
    const { children } = await makeClass();
    const [i0, i1] = await Promise.all(children.slice(0, 2).map((c) => prisma.inviteCode.findUniqueOrThrow({ where: { childId: c.id } })));
    expect(await redeemInvite({ inviteId: i0.id, email: "nope", password: "password123", displayName: "x" })).toEqual({ ok: false, reason: "bad_email" });
    expect(await redeemInvite({ inviteId: i0.id, email: "a@example.com", password: "short", displayName: "x" })).toEqual({ ok: false, reason: "weak_password" });
    expect((await redeemInvite({ inviteId: i0.id, email: "a@example.com", password: "password123", displayName: "x" })).ok).toBe(true);
    expect(await redeemInvite({ inviteId: i1.id, email: "a@example.com", password: "password123", displayName: "x" })).toEqual({ ok: false, reason: "email_taken" });
    // rolled back: the second code is still usable
    expect((await prisma.inviteCode.findUniqueOrThrow({ where: { id: i1.id } })).status).toBe("ACTIVE");
    expect((await redeemInvite({ inviteId: i1.id, email: "b@example.com", password: "password123", displayName: "x" })).ok).toBe(true);
  });

  it("supports Google sign-up without a password, still only through an invite", async () => {
    const { children } = await makeClass();
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });
    const res = await redeemInvite({ inviteId: invite.id, email: "g@example.com", googleSub: "google-sub-1", displayName: "הורה" });
    expect(res.ok).toBe(true);
    const user = await prisma.user.findUniqueOrThrow({ where: { googleSub: "google-sub-1" } });
    expect(user.passwordHash).toBeNull();
  });

  it("locks after too many mismatches, and respects revoked / expired codes", async () => {
    const { children } = await makeClass();
    const [a, b, c] = await Promise.all(children.map((ch) => prisma.inviteCode.findUniqueOrThrow({ where: { childId: ch.id } })));
    for (let i = 0; i < MAX_INVITE_ATTEMPTS; i++) await registerInviteMismatch(a.id);
    expect(await lookupInvite(a.code)).toMatchObject({ ok: false, reason: "locked" });
    await prisma.inviteCode.update({ where: { id: b.id }, data: { status: "REVOKED" } });
    expect(await lookupInvite(b.code)).toMatchObject({ ok: false, reason: "revoked" });
    await prisma.inviteCode.update({ where: { id: c.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await lookupInvite(c.code)).toMatchObject({ ok: false, reason: "expired" });
    expect(await redeemInvite({ inviteId: c.id, email: "x@example.com", password: "password123", displayName: "x" })).toEqual({ ok: false, reason: "invite_unavailable" });
  });
});

describe("invite code: second use for the child's device", () => {
  it("works once for the parent, then once for the child's device, then is spent", async () => {
    const { children } = await makeClass();
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: true, mode: "parent" });
    expect(await claimChildDevice(invite.id)).toEqual({ ok: false }); // no device before the parent

    const res = await redeemInvite({ inviteId: invite.id, email: "p@example.com", password: "password123", displayName: "p" });
    if (!res.ok) throw new Error("setup");
    // parent registered but has not finished consent/onboarding yet
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: false, reason: "parent_first" });
    expect(await claimChildDevice(invite.id)).toEqual({ ok: false });

    await recordConsents(children[0].id, res.userId, REQUIRED_CONSENTS.map((c) => c.type), false);
    await prisma.childProfile.update({ where: { id: children[0].id }, data: { onboardingStep: 5 } });
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: true, mode: "child_device", childId: children[0].id });

    // concurrent attempts: exactly one device gets in
    const claims = await Promise.all([claimChildDevice(invite.id), claimChildDevice(invite.id), claimChildDevice(invite.id)]);
    expect(claims.filter((c) => c.ok)).toHaveLength(1);
    expect(claims.find((c) => c.ok)).toMatchObject({ userId: res.userId, childId: children[0].id });
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: false, reason: "used" });
    // a second account can still never be created from the code
    expect(await redeemInvite({ inviteId: invite.id, email: "x@example.com", password: "password123", displayName: "x" })).toEqual({ ok: false, reason: "invite_unavailable" });
    expect(await prisma.user.count()).toBe(1);
  });

  it("reset disconnects the child's device sessions only, and re-arms the code", async () => {
    const { children } = await makeClass();
    const fam = await onboard(children[0].id, "p@example.com");
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });
    expect((await claimChildDevice(invite.id)).ok).toBe(true);
    const exp = new Date(Date.now() + 1e6);
    await prisma.session.createMany({ data: [
      { userId: fam.userId, tokenHash: "parent-phone", expiresAt: exp },
      { userId: fam.userId, tokenHash: "kid-tablet", expiresAt: exp, childView: true, childDevice: true },
    ] });
    await resetChildDevice(children[0].id);
    expect((await prisma.session.findMany({ where: { userId: fam.userId } })).map((s) => s.tokenHash)).toEqual(["parent-phone"]);
    expect(await lookupInvite(invite.code)).toMatchObject({ ok: true, mode: "child_device" });
  });
});

describe("consent", () => {
  it("requires every mandatory consent and records each one", async () => {
    const { children } = await makeClass();
    const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } });
    const res = await redeemInvite({ inviteId: invite.id, email: "p@example.com", password: "password123", displayName: "p" });
    if (!res.ok) throw new Error("setup");
    const all = REQUIRED_CONSENTS.map((c) => c.type);

    expect(await recordConsents(children[0].id, res.userId, all.slice(1), false)).toBe(false);
    expect(await prisma.consentRecord.count()).toBe(0);
    expect(await hasRequiredConsents(children[0].id)).toBe(false);

    expect(await recordConsents(children[0].id, res.userId, all, false)).toBe(true);
    expect(await hasRequiredConsents(children[0].id)).toBe(true);
    expect(await prisma.consentRecord.count({ where: { granted: true } })).toBe(all.length);
    expect((await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } })).sharedDisplay).toBe(false);

    await setSharedDisplay(children[0].id, res.userId, true);
    await prisma.childProfile.update({ where: { id: children[0].id }, data: { showInGallery: true } });
    await setSharedDisplay(children[0].id, res.userId, false);
    const child = await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } });
    expect(child.sharedDisplay).toBe(false);
    expect(child.showInGallery).toBe(false); // revoking consent also pulls the child from the gallery
  });
});

describe("parent / child isolation", () => {
  it("a parent's own-children query never returns another family's child", async () => {
    const { children } = await makeClass();
    const a = await onboard(children[0].id, "a@example.com");
    const b = await onboard(children[1].id, "b@example.com");
    const mineA = await prisma.childProfile.findMany({ where: { parentId: a.parentProfileId } });
    const mineB = await prisma.childProfile.findMany({ where: { parentId: b.parentProfileId } });
    expect(mineA.map((c) => c.id)).toEqual([children[0].id]);
    expect(mineB.map((c) => c.id)).toEqual([children[1].id]);
    const actorA = { role: "PARENT" as const, parentProfileId: a.parentProfileId };
    expect(canManageChild(actorA, mineA[0])).toBe(true);
    expect(canManageChild(actorA, mineB[0])).toBe(false);
    const unclaimed = await prisma.childProfile.findUniqueOrThrow({ where: { id: children[2].id } });
    expect(canManageChild(actorA, unclaimed)).toBe(false);
  });

  it("personalised stories are visible only to their child", async () => {
    const { room, children } = await makeClass();
    const forA = await prisma.story.create({ data: { classRoomId: room.id, title: "אישי", summary: "", content: "x", status: "PUBLISHED", forChildId: children[0].id } });
    await prisma.story.create({ data: { classRoomId: room.id, title: "כללי", summary: "", content: "x", status: "PUBLISHED" } });
    await prisma.story.create({ data: { classRoomId: room.id, title: "טיוטה", summary: "", content: "x", status: "DRAFT" } });
    const seenByA = await prisma.story.findMany({ where: storyFilter(room.id, children[0].id) });
    const seenByB = await prisma.story.findMany({ where: storyFilter(room.id, children[1].id) });
    expect(seenByA.map((s) => s.title).sort()).toEqual(["אישי", "כללי"]);
    expect(seenByB.map((s) => s.title)).toEqual(["כללי"]);
    expect(await prisma.story.findFirst({ where: { id: forA.id, ...storyFilter(room.id, children[1].id) } })).toBeNull();
  });
});

describe("photo upload", () => {
  it("stores a re-encoded private copy, replaces the old one, rejects fakes", async () => {
    const { children } = await makeClass();
    const jpeg = await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#88aadd" } }).jpeg().withExif({ IFD0: { Copyright: "secret-location" } }).toBuffer();

    expect(await saveChildPhoto(children[0].id, Buffer.from("<script>alert(1)</script>"))).toEqual({ ok: false, error: "bad_type" });
    expect(await saveChildPhoto(children[0].id, Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]))).toEqual({ ok: false, error: "corrupt" });
    expect(await prisma.childPhotoAsset.count()).toBe(0);

    const first = await saveChildPhoto(children[0].id, jpeg);
    expect(first.ok).toBe(true);
    const asset = await prisma.childPhotoAsset.findFirstOrThrow({ where: { childId: children[0].id } });
    expect(asset.mime).toBe("image/webp");
    expect(Math.max(asset.width, asset.height)).toBeLessThanOrEqual(1024);
    const stored = await storage.get(asset.storageKey);
    expect(stored).not.toBeNull();
    expect(stored!.toString("latin1")).not.toContain("secret-location"); // metadata stripped

    await saveChildPhoto(children[0].id, jpeg);
    expect(await prisma.childPhotoAsset.count({ where: { childId: children[0].id } })).toBe(1);
    expect(await storage.get(asset.storageKey)).toBeNull(); // old original removed
  });

  it("refuses path traversal in storage keys", async () => {
    expect(await storage.get("../../etc/passwd")).toBeNull(); // never reads outside the storage root
    await expect(storage.put("photos/../../x", Buffer.from("x"))).rejects.toThrow();
  });
});

describe("games, missions and rewards", () => {
  it("records a round, clamps the score, pays rewards, completes game missions and awards badges", async () => {
    const { room, children } = await makeClass();
    const fam = await onboard(children[0].id, "a@example.com");
    await prisma.mission.create({ data: { classRoomId: room.id, title: "חשבון", description: "x", type: "GAME", gameSlug: "math-monsters", rewardStars: 2, rewardCoins: 10 } });
    const pet = await getOrCreatePet(children[0].id);
    await hatchPet(children[0].id, "ענבי");

    const out = await recordGameSession({ childId: children[0].id, classRoomId: room.id, userId: fam.userId, slug: "math-monsters", difficulty: "hard", score: 999999, maxScore: 8, durationSec: 60 });
    expect(out).toMatchObject({ stars: 3, coins: 30, missionsCompleted: ["חשבון"] });
    expect(out!.newBadges.map((b) => b.key)).toEqual(expect.arrayContaining(["first_game", "math_star", "mission_1", "pet_hatch"]));

    const child = await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } });
    expect(child.stars).toBe(3 + 2);
    expect(child.coins).toBe(30 + 10);
    expect(child.streakDays).toBe(1);
    const session = await prisma.gameSession.findFirstOrThrow();
    expect(session.score).toBe(8);
    expect((await prisma.pet.findUniqueOrThrow({ where: { id: pet.id } })).xp).toBeGreaterThan(0);

    // An immediate second round is recorded but pays nothing (anti-farming).
    const again = await recordGameSession({ childId: children[0].id, classRoomId: room.id, userId: fam.userId, slug: "math-monsters", difficulty: "hard", score: 8, maxScore: 8, durationSec: 1 });
    expect(again).toMatchObject({ coins: 0, missionsCompleted: [] });
    expect((await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } })).coins).toBe(40);
  });

  it("initializes a missing classroom game once and preserves an administrator's disable setting", async () => {
    const { classroomGame } = await import("@/lib/games/catalog-row");
    const { getGame } = await import("@/lib/games/registry");
    const game = getGame("memory")!;
    await prisma.game.deleteMany({ where: { slug: game.slug } });
    const rows = await Promise.all([classroomGame(game), classroomGame(game)]);
    expect(rows.every(row => row.isEnabled && row.isPlayable)).toBe(true);
    expect(await prisma.game.count({ where: { slug: game.slug } })).toBe(1);
    await prisma.game.update({ where: { slug: game.slug }, data: { isEnabled: false } });
    expect((await classroomGame(game)).isEnabled).toBe(false);
  });

  it("rejects unknown or disabled games and bad difficulty", async () => {
    const { room, children } = await makeClass();
    const base = { childId: children[0].id, classRoomId: room.id, userId: "u", score: 1, maxScore: 1, durationSec: 1 };
    expect(await recordGameSession({ ...base, slug: "nope", difficulty: "easy" })).toBeNull();
    expect(await recordGameSession({ ...base, slug: "memory", difficulty: "godmode" })).toBeNull();
    await prisma.game.update({ where: { slug: "memory" }, data: { isEnabled: false } });
    expect(await recordGameSession({ ...base, slug: "memory", difficulty: "easy" })).toBeNull();
    expect(await prisma.gameSession.count()).toBe(0);
  });

  it("a mission pays once, and only inside its own class", async () => {
    const { room, children } = await makeClass();
    const other = await makeClass(["זר"]);
    const m = await prisma.mission.create({ data: { classRoomId: room.id, title: "מ", description: "x", rewardStars: 2, rewardCoins: 10 } });
    expect(await completeMission(children[0].id, m.id, room.id, null)).toBe(true);
    expect(await completeMission(children[0].id, m.id, room.id, null)).toBe(false);
    expect(await completeMission(other.children[0].id, m.id, other.room.id, null)).toBe(false);
    expect((await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } })).stars).toBe(2);
  });

  it("story views complete story missions and count once per hour", async () => {
    const { room, children } = await makeClass();
    const story = await prisma.story.create({ data: { classRoomId: room.id, title: "ס", summary: "", content: "x", status: "PUBLISHED" } });
    await prisma.mission.create({ data: { classRoomId: room.id, title: "קריאה", description: "x", type: "STORY", rewardStars: 1, rewardCoins: 5 } });
    await recordStoryView(children[0].id, story.id, room.id, null as unknown as string);
    await recordStoryView(children[0].id, story.id, room.id, null as unknown as string);
    expect(await prisma.storyView.count()).toBe(1);
    expect(await prisma.missionCompletion.count()).toBe(1);
    expect((await grantAchievements(children[0].id)).map((b) => b.key)).toEqual(expect.arrayContaining(["reader_1", "mission_1"]));
    expect(await grantAchievements(children[0].id)).toEqual([]); // idempotent
  });

  it("teacher badges: only manual ones can be handed out", async () => {
    const { children } = await makeClass();
    expect(await awardManualAchievement(children[0].id, "kind_helper")).toBe(true);
    expect(await awardManualAchievement(children[0].id, "kind_helper")).toBe(true);
    expect(await awardManualAchievement(children[0].id, "games_20")).toBe(false);
    expect(await prisma.childAchievement.count()).toBe(1);
  });
});

describe("pet shop", () => {
  it("cannot overspend, even with rapid double taps", async () => {
    const { children } = await makeClass();
    await getOrCreatePet(children[0].id);
    expect(await buyAccessory(children[0].id, "crown")).toBe("poor");
    await prisma.childProfile.update({ where: { id: children[0].id }, data: { coins: 30 } });
    const results = await Promise.all([buyAccessory(children[0].id, "bow"), buyAccessory(children[0].id, "glasses"), buyAccessory(children[0].id, "scarf")]);
    expect(results.filter((r) => r === "ok").length).toBe(1);
    expect((await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } })).coins).toBeGreaterThanOrEqual(0);
    expect(await buyAccessory(children[0].id, "nope")).toBe("unknown");
  });

  it("an unhatched egg cannot be cared for; a hatched pet can", async () => {
    const { children } = await makeClass();
    expect(await petAct(children[0].id, "feed")).toBeNull();
    expect((await hatchPet(children[0].id, "   ")).ok).toBe(false);
    expect((await hatchPet(children[0].id, "ענבי")).ok).toBe(true);
    await prisma.pet.update({ where: { childId: children[0].id }, data: { hunger: 40 } });
    expect(await petAct(children[0].id, "feed")).toMatchObject({ gainedXp: 5 });
  });
});

describe("deletion never removes a staff account", () => {
  it("FULL deletion of a child linked to an admin only unlinks it", async () => {
    const { children } = await makeClass();
    const admin = await prisma.user.create({ data: { email: "boss@example.com", displayName: "מנהל", role: "ADMIN", isSuperAdmin: true, passwordHash: "x", parentProfile: { create: {} } }, include: { parentProfile: true } });
    await prisma.childProfile.update({ where: { id: children[0].id }, data: { parentId: admin.parentProfile!.id, onboardingStep: 5 } });
    await executeDeletion(children[0].id, "FULL", null);
    expect(await prisma.user.findUnique({ where: { id: admin.id } })).not.toBeNull();
    expect((await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id } })).parentId).toBeNull();
  });
});

describe("password changes keep the child's own device connected", () => {
  it("an e-mail reset signs out grown-up sessions only", async () => {
    const { children } = await makeClass();
    const fam = await onboard(children[0].id, "a@example.com");
    const exp = new Date(Date.now() + 1e6);
    await prisma.session.createMany({ data: [
      { userId: fam.userId, tokenHash: "grown-up", expiresAt: exp },
      { userId: fam.userId, tokenHash: "kid-tablet", expiresAt: exp, childView: true, childDevice: true },
    ] });
    const r = await createPasswordReset("a@example.com");
    expect(await resetPassword(r!.token, "brand-new-pass")).toBe("ok");
    expect((await prisma.session.findMany({ where: { userId: fam.userId } })).map((s) => s.tokenHash)).toEqual(["kid-tablet"]);
  });
});

describe("password reset by e-mail", () => {
  it("issues a single-use, expiring token and signs out other sessions", async () => {
    const { children } = await makeClass();
    const fam = await onboard(children[0].id, "a@example.com");
    await prisma.session.create({ data: { userId: fam.userId, tokenHash: "old-session", expiresAt: new Date(Date.now() + 1e6) } });

    expect(await createPasswordReset("nobody@example.com")).toBeNull();
    const first = await createPasswordReset("A@Example.com");
    const second = await createPasswordReset("a@example.com");
    expect(first && second).toBeTruthy();
    expect(await prisma.passwordReset.count()).toBe(1); // a new request invalidates the previous link
    expect((await prisma.passwordReset.findFirstOrThrow()).tokenHash).not.toBe(second!.token); // only a hash is stored

    expect(await resetPassword(first!.token, "brand-new-pass")).toBe("invalid");
    expect(await resetPassword(second!.token, "short")).toBe("weak");
    expect(await resetPassword(second!.token, "brand-new-pass")).toBe("ok");
    expect(await resetPassword(second!.token, "another-pass-1")).toBe("invalid");

    const user = await prisma.user.findUniqueOrThrow({ where: { id: fam.userId } });
    expect(await verifyPassword("brand-new-pass", user.passwordHash!)).toBe(true);
    expect(await prisma.session.count({ where: { userId: fam.userId, childDevice: false } })).toBe(0);
  });

  it("rejects expired tokens", async () => {
    const { children } = await makeClass();
    await onboard(children[0].id, "a@example.com");
    const r = await createPasswordReset("a@example.com");
    await prisma.passwordReset.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await resetPassword(r!.token, "brand-new-pass")).toBe("invalid");
  });
});

describe("data deletion", () => {
  it("PHOTO_ONLY removes images and keeps the account", async () => {
    const { children } = await makeClass();
    const fam = await onboard(children[0].id, "a@example.com");
    const jpeg = await sharp({ create: { width: 50, height: 50, channels: 3, background: "#fff" } }).jpeg().toBuffer();
    await saveChildPhoto(children[0].id, jpeg);
    const key = (await prisma.childPhotoAsset.findFirstOrThrow()).storageKey;
    await createDeletionRequest(children[0].id, fam.userId, "PHOTO_ONLY");
    await executeDeletion(children[0].id, "PHOTO_ONLY", null);
    expect(await prisma.childPhotoAsset.count()).toBe(0);
    expect(await storage.get(key)).toBeNull();
    expect(await prisma.user.count()).toBe(1);
    expect((await prisma.deletionRequest.findFirstOrThrow()).status).toBe("COMPLETED");
  });

  it("FULL wipes everything personal, removes the parent account, and leaves other families untouched", async () => {
    const { room, children } = await makeClass();
    const a = await onboard(children[0].id, "a@example.com");
    const b = await onboard(children[1].id, "b@example.com");
    for (const c of [children[0], children[1]]) {
      await hatchPet(c.id, "חיה");
      await recordGameSession({ childId: c.id, classRoomId: room.id, userId: c === children[0] ? a.userId : b.userId, slug: "memory", difficulty: "easy", score: 6, maxScore: 6, durationSec: 30 });
    }
    await prisma.childProfile.update({ where: { id: children[0].id }, data: { nickname: "דנדוש", birthday: new Date("2020-01-01"), avatarConfig: { skin: 1 } } });
    const oldCode = (await prisma.inviteCode.findUniqueOrThrow({ where: { childId: children[0].id } })).code;

    await createDeletionRequest(children[0].id, a.userId, "FULL", "עוברים דירה");
    await executeDeletion(children[0].id, "FULL", null);

    const wiped = await prisma.childProfile.findUniqueOrThrow({ where: { id: children[0].id }, include: { invite: true, pet: true, consents: true, gameSessions: true, achievements: true } });
    expect(wiped).toMatchObject({ parentId: null, nickname: null, birthday: null, avatarConfig: null, stars: 0, coins: 0, onboardingStep: 0, sharedDisplay: false });
    expect(wiped.pet).toBeNull();
    expect(wiped.consents).toEqual([]);
    expect(wiped.gameSessions).toEqual([]);
    expect(wiped.achievements).toEqual([]);
    expect(wiped.invite!.status).toBe("ACTIVE");
    expect(wiped.invite!.code).not.toBe(oldCode);
    expect(await prisma.user.findUnique({ where: { id: a.userId } })).toBeNull();
    expect(await prisma.activityLog.count({ where: { childId: children[0].id } })).toBe(0);

    // The other family is intact.
    const other = await prisma.childProfile.findUniqueOrThrow({ where: { id: children[1].id }, include: { pet: true, gameSessions: true } });
    expect(other.parentId).toBe(b.parentProfileId);
    expect(other.pet).not.toBeNull();
    expect(other.gameSessions).toHaveLength(1);
    expect(await prisma.user.findUnique({ where: { id: b.userId } })).not.toBeNull();
  });
});
