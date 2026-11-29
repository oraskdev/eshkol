import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuth } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";

export const dynamic = "force-dynamic";

/**
 * The class hero's intro video. Signed-in class members only, unless the
 * admin explicitly made it public. Supports Range requests (needed by
 * Safari/iOS to play video).
 */
export async function GET(req: Request) {
  const room = await getClassRoom();
  if (!room.introVideoKey) return new NextResponse(null, { status: 404 });
  if (!room.introPublic && !(await getAuth())) return new NextResponse(null, { status: 404 });
  const data = await storage.get(room.introVideoKey);
  if (!data) return new NextResponse(null, { status: 404 });

  const total = data.length;
  const base = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": room.introPublic ? "public, max-age=3600" : "private, max-age=3600" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
    let end = m[1] && m[2] ? Number(m[2]) : total - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    end = Math.min(end, total - 1);
    start = Math.max(0, start);
    return new NextResponse(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...base, "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new NextResponse(new Uint8Array(data), { headers: { ...base, "Content-Length": String(total) } });
}
