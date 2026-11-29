import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";
import { getAuth } from "@/lib/auth/session";
import { canManageChild } from "@/lib/auth/permissions";

/**
 * Original uploaded photo. Only the child's own parent and the admin may
 * see it — never teachers, never other families.
 */
export async function GET(_: Request, { params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const auth = await getAuth();
  if (!auth || auth.childView) return new NextResponse(null, { status: 404 });
  const child = await prisma.childProfile.findUnique({ where: { id: childId }, select: { parentId: true } });
  if (!child || !canManageChild(auth, child)) return new NextResponse(null, { status: 404 });
  const photo = await prisma.childPhotoAsset.findFirst({ where: { childId }, orderBy: { createdAt: "desc" } });
  const data = photo ? await storage.get(photo.storageKey) : null;
  if (!photo || !data) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": photo.mime, "Cache-Control": "private, no-store" } });
}
