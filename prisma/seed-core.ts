/**
 * Idempotent seeding used by `npm run db:seed` and by the production
 * bootstrap. Real names are NEVER committed: they come from
 *   1. prisma/seed.local.json (git-ignored), or
 *   2. the SEED_DATA_B64 env var (the same JSON, base64-encoded), or
 *   3. the SEED_* env vars,
 * and otherwise obvious placeholders are used.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import sharp from "sharp";
import { addChildren, addSampleContent, ensureThemes, PLACEHOLDER_CHILDREN, syncCatalog } from "../src/lib/seed-content";
import { storage } from "../src/lib/storage";

type LocalSeed = {
  schoolName?: string;
  city?: string;
  schoolYear?: string;
  teacherName?: string;
  heroFirstName?: string;
  heroLastName?: string;
  heroAvatar?: Prisma.InputJsonValue;
  children?: { firstName: string; lastName?: string }[];
};

function loadLocal(): LocalSeed {
  const file = path.join(__dirname, "seed.local.json");
  try {
    if (process.env.SEED_DATA_B64) return JSON.parse(Buffer.from(process.env.SEED_DATA_B64, "base64").toString("utf8"));
    if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    console.warn("[seed] could not read local seed data:", e instanceof Error ? e.message : e);
  }
  return {};
}

async function ensureUser(prisma: PrismaClient, kind: "ADMIN" | "TEACHER", email: string, name: string, envPassword: string | undefined) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;
  const password = envPassword || randomBytes(9).toString("base64url");
  if (!envPassword) console.log(`[seed] ${kind} ${email} — generated password: ${password}  (change it after first login)`);
  return prisma.user.create({ data: { email, displayName: name, role: kind, passwordHash: await bcrypt.hash(password, 11) } });
}

export async function runSeed(prisma: PrismaClient) {
  const local = loadLocal();
  const teacherName = local.teacherName || process.env.SEED_TEACHER_NAME || "המורה";
  const heroName = local.heroFirstName || process.env.SEED_HERO_NAME || "";

  await syncCatalog(prisma);

  let room = await prisma.classRoom.findFirst({ orderBy: { createdAt: "asc" } });
  const fresh = !room;
  if (!room) {
    room = await prisma.classRoom.create({
      data: {
        slug: "a1",
        schoolName: local.schoolName || process.env.SEED_SCHOOL_NAME || "בית הספר (placeholder)",
        city: local.city || process.env.SEED_CITY || "",
        schoolYear: local.schoolYear || "",
      },
    });
  }
  await ensureThemes(prisma, room.id);

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const teacherEmail = (process.env.SEED_TEACHER_EMAIL || "teacher@example.com").toLowerCase();
  const firstAdmin = await ensureUser(prisma, "ADMIN", adminEmail, "מנהל הכיתה", process.env.SEED_ADMIN_PASSWORD);

  // Super admin: the only account that may grant or revoke the ADMIN role.
  const superEmail = process.env.SEED_SUPERADMIN_EMAIL?.trim().toLowerCase();
  if (superEmail) {
    const su = await ensureUser(prisma, "ADMIN", superEmail, "מנהל ראשי", process.env.SEED_SUPERADMIN_PASSWORD);
    if (!su.isSuperAdmin || su.role !== "ADMIN") await prisma.user.update({ where: { id: su.id }, data: { isSuperAdmin: true, role: "ADMIN" } });
  } else if ((await prisma.user.count({ where: { isSuperAdmin: true } })) === 0) {
    await prisma.user.update({ where: { id: firstAdmin.id }, data: { isSuperAdmin: true } });
  }
  const teacher = await ensureUser(prisma, "TEACHER", teacherEmail, teacherName, process.env.SEED_TEACHER_PASSWORD);
  await prisma.teacherProfile.upsert({ where: { userId: teacher.id }, update: {}, create: { userId: teacher.id, classRoomId: room.id, displayName: teacherName } });

  // Roster — only when the class is empty, so re-running never duplicates.
  if ((await prisma.childProfile.count({ where: { classRoomId: room.id } })) === 0) {
    if (local.children?.length) await addChildren(prisma, room.id, local.children);
    else await addChildren(prisma, room.id, PLACEHOLDER_CHILDREN.map((firstName, i) => ({ firstName: i === 0 && heroName ? heroName : firstName })), true);
  }

  // Class hero.
  if (!room.heroChildId) {
    const hero =
      (heroName && (await prisma.childProfile.findFirst({ where: { classRoomId: room.id, firstName: heroName, ...(local.heroLastName ? { lastName: local.heroLastName } : {}) } }))) ||
      (await prisma.childProfile.findFirst({ where: { classRoomId: room.id }, orderBy: { seatIndex: "asc" } }));
    if (hero) {
      if (local.heroAvatar) await prisma.childProfile.update({ where: { id: hero.id }, data: { avatarConfig: local.heroAvatar } });
      room = await prisma.classRoom.update({ where: { id: room.id }, data: { heroChildId: hero.id } });
      // A sample pet so the pet screen can be demoed right away.
      await prisma.pet.upsert({ where: { childId: hero.id }, update: {}, create: { childId: hero.id, type: "grapey" } });
    }
  }

  // Optional hero artwork from a private, git-ignored file.
  if (!room.heroImageKey) {
    const img = ["hero.jpg", "hero.png", "hero.webp"].map((f) => path.join(__dirname, "..", "assets", "private", f)).find(existsSync);
    if (img) {
      const out = await sharp(readFileSync(img)).rotate().resize(640, 640, { fit: "cover", position: "attention" }).webp({ quality: 88 }).toBuffer();
      await storage.put("branding/hero-seed.webp", out);
      await prisma.classRoom.update({ where: { id: room.id }, data: { heroImageKey: "branding/hero-seed.webp" } });
    }
  }

  // Optional intro video from private, git-ignored files.
  if (!room.introVideoKey) {
    const video = path.join(__dirname, "..", "assets", "private", "intro.mp4");
    const poster = path.join(__dirname, "..", "assets", "private", "intro-poster.jpg");
    if (existsSync(video)) {
      await storage.put("branding/intro-seed.mp4", readFileSync(video));
      let introPosterKey: string | null = null;
      if (existsSync(poster)) {
        await storage.put("branding/intro-poster-seed.webp", await sharp(readFileSync(poster)).resize(720, 1280, { fit: "cover" }).webp({ quality: 84 }).toBuffer());
        introPosterKey = "branding/intro-poster-seed.webp";
      }
      await prisma.classRoom.update({ where: { id: room.id }, data: { introVideoKey: "branding/intro-seed.mp4", introPosterKey } });
    }
  }

  const heroChild = room.heroChildId ? await prisma.childProfile.findUnique({ where: { id: room.heroChildId } }) : null;
  await addSampleContent(prisma, room.id, { teacher: teacherName, hero: heroChild?.firstName ?? "גיבור הכיתה", className: room.className });

  return { fresh, classRoomId: room.id, children: await prisma.childProfile.count({ where: { classRoomId: room.id } }) };
}
