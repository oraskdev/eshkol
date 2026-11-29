import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";
import { getAuth } from "@/lib/auth/session";
import { canManageChild } from "@/lib/auth/permissions";

/**
 * AI-generated cartoon avatar (optional pipeline). Visible to the child's
 * own family + staff, and to other class families only with the parent's
 * shared-display consent.
 */
export async function GET(_: Request, { params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const auth = await getAuth();
  if (!auth) return new NextResponse(null, { status: 404 });
  const child = await prisma.childProfile.findUnique({ where: { id: childId }, select: { parentId: true, sharedDisplay: true } });
  if (!child) return new NextResponse(null, { status: 404 });
  const allowed = canManageChild(auth, child) || auth.role === "TEACHER" || child.sharedDisplay;
  if (!allowed) return new NextResponse(null, { status: 404 });
  const asset = await prisma.avatarAsset.findFirst({ where: { childId, kind: "AI_IMAGE", isActive: true }, orderBy: { createdAt: "desc" } });
  const data = asset?.storageKey ? await storage.get(asset.storageKey) : null;
  if (!data) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=300" } });
}
