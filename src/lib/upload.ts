import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const;

export type UploadError = "empty" | "too_large" | "bad_type" | "corrupt";

/** Detects the real file type from magic bytes — never trust the browser. */
export function sniffImageMime(buf: Uint8Array): (typeof ALLOWED_MIME)[number] | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...buf.slice(0, 4)) === "RIFF";
  const webp = String.fromCharCode(...buf.slice(8, 12)) === "WEBP";
  if (riff && webp) return "image/webp";
  return null;
}

export function validateUpload(buf: Uint8Array): { ok: true; mime: string } | { ok: false; error: UploadError } {
  if (buf.length === 0) return { ok: false, error: "empty" };
  if (buf.length > MAX_UPLOAD_BYTES) return { ok: false, error: "too_large" };
  const mime = sniffImageMime(buf);
  if (!mime) return { ok: false, error: "bad_type" };
  return { ok: true, mime };
}

/**
 * Re-encodes the image: strips EXIF/GPS metadata, fixes rotation, caps size.
 * Whatever the parent uploaded, only this clean WebP is ever stored.
 */
export async function processPhoto(buf: Buffer, maxSide = 1024) {
  const out = await sharp(buf, { failOn: "error" })
    .rotate()
    .resize(maxSide, maxSide, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer({ resolveWithObject: true });
  return { data: out.data, width: out.info.width, height: out.info.height, mime: "image/webp" };
}

export const UPLOAD_ERROR_HE: Record<UploadError, string> = {
  empty: "לא נבחרה תמונה.",
  too_large: "התמונה גדולה מדי (עד 6MB).",
  bad_type: "אפשר להעלות רק תמונות JPG, PNG או WEBP.",
  corrupt: "לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת.",
};
