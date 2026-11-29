import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuth } from "@/lib/auth/session";

export async function POST() {
  const auth = await getAuth();
  if (!auth) return new NextResponse(null, { status: 401 });
  await prisma.user.update({ where: { id: auth.userId }, data: { lastSeenAt: new Date() } });
  return new NextResponse(null, { status: 204 });
}
