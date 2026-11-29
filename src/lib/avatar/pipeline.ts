import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";

/**
 * Avatar pipeline.
 *
 * Default provider ("svg"): the built-in cartoon builder — the parent picks
 * skin/hair/eyes, and the avatar is rendered as SVG wearing the school shirt.
 * Nothing leaves the server.
 *
 * Optional provider ("openai"): turns the uploaded photo into a cartoon via
 * the OpenAI Images API. It is OFF unless AVATAR_AI_ENABLED=true AND an
 * OPENAI_API_KEY exists, because it sends a child's photo to a third party.
 * The parent's AVATAR_GENERATION consent is required either way.
 */
export function aiAvatarEnabled(): boolean {
  return process.env.AVATAR_AI_ENABLED === "true" && !!process.env.OPENAI_API_KEY;
}

/** The uniform every avatar wears — single place that defines the "shirt concept". */
export function uniformPrompt(brand: { shirtLine1: string; shirtLine2: string }): string {
  return [
    "Colorful premium 3D-style cartoon portrait of a happy first-grade child, chest-up, soft studio light, plain pastel background.",
    "Keep the child's hairstyle, hair colour, skin tone and friendly expression from the reference photo, but stylised — not photorealistic.",
    `The child wears the school uniform: a plain black crew-neck t-shirt with a small white outline emblem of a grape cluster with one leaf on the chest, and above it small white Hebrew lettering "${brand.shirtLine1} ${brand.shirtLine2}".`,
    "No watermark, no coloured patch behind the emblem, no other text, no logos, no other people.",
  ].join(" ");
}

export async function generateAiAvatar(childId: string, brand: { shirtLine1: string; shirtLine2: string }): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!aiAvatarEnabled()) return { ok: false, error: "AI_AVATAR_DISABLED" };
  const photo = await prisma.childPhotoAsset.findFirst({ where: { childId }, orderBy: { createdAt: "desc" } });
  if (!photo) return { ok: false, error: "NO_PHOTO" };
  const data = await storage.get(photo.storageKey);
  if (!data) return { ok: false, error: "NO_PHOTO" };

  const form = new FormData();
  form.set("model", process.env.OPENAI_IMAGE_MODEL || "gpt-image-1");
  form.set("prompt", uniformPrompt(brand));
  form.set("size", "1024x1024");
  form.set("image", new Blob([new Uint8Array(data)], { type: "image/webp" }), "photo.webp");
  try {
    const res = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(120_000),
    });
    const json = await res.json();
    const b64 = json?.data?.[0]?.b64_json;
    if (!res.ok || !b64) return { ok: false, error: json?.error?.message?.slice(0, 200) || `HTTP ${res.status}` };
    const { default: sharp } = await import("sharp");
    const out = await sharp(Buffer.from(b64, "base64")).resize(512, 512, { fit: "cover" }).webp({ quality: 88 }).toBuffer();
    const key = `avatars/${childId}/${randomUUID()}.webp`;
    await storage.put(key, out);
    const old = await prisma.avatarAsset.findMany({ where: { childId, kind: "AI_IMAGE" } });
    await prisma.avatarAsset.create({ data: { childId, kind: "AI_IMAGE", storageKey: key, provider: "openai", isActive: true } });
    for (const o of old) if (o.storageKey) await storage.remove(o.storageKey);
    await prisma.avatarAsset.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message.slice(0, 200) : "UNKNOWN" };
  }
}
