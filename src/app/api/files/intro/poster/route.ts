import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuth } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";

export const dynamic = "force-dynamic";

export async function GET() {
  const room = await getClassRoom();
  if (!room.introPosterKey) return new NextResponse(null, { status: 404 });
  if (!room.introPublic && !(await getAuth())) return new NextResponse(null, { status: 404 });
  const data = await storage.get(room.introPosterKey);
  if (!data) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": room.introPublic ? "public, max-age=3600" : "private, max-age=3600" } });
}
