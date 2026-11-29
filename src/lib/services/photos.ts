import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";
import { processPhoto, validateUpload, type UploadError } from "@/lib/upload";

/**
 * Stores a child's photo: validate → re-encode (strips metadata) → private
 * storage. Older photos of the same child are removed so only one original
 * is ever kept.
 */
export async function saveChildPhoto(childId: string, raw: Buffer): Promise<{ ok: true; assetId: string } | { ok: false; error: UploadError }> {
  const check = validateUpload(raw);
  if (!check.ok) return check;
  let processed;
  try {
    processed = await processPhoto(raw);
  } catch {
    return { ok: false, error: "corrupt" };
  }
  const key = `photos/${childId}/${randomUUID()}.webp`;
  await storage.put(key, processed.data);
  const old = await prisma.childPhotoAsset.findMany({ where: { childId } });
  const asset = await prisma.childPhotoAsset.create({
    data: { childId, storageKey: key, mime: processed.mime, sizeBytes: processed.data.length, width: processed.width, height: processed.height },
  });
  for (const o of old) await storage.remove(o.storageKey);
  await prisma.childPhotoAsset.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
  return { ok: true, assetId: asset.id };
}

/** Removes every stored image (originals + generated avatars) of a child. */
export async function deleteChildImages(childId: string) {
  await storage.removePrefix(`photos/${childId}`);
  await storage.removePrefix(`avatars/${childId}`);
  await prisma.childPhotoAsset.deleteMany({ where: { childId } });
  await prisma.avatarAsset.deleteMany({ where: { childId, kind: "AI_IMAGE" } });
}
