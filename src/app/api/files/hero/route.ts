import { NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuth } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";

/** Class-hero artwork. Signed-in class members only — never public. */
export async function GET() {
  const auth = await getAuth();
  if (!auth) return new NextResponse(null, { status: 404 });
  const room = await getClassRoom();
  const data = room.heroImageKey ? await storage.get(room.heroImageKey) : null;
  if (!data) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=300" } });
}
