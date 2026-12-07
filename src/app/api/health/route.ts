import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Render health check. It reports that the web process is alive and answers
 * within Render's 5-second limit even when the database is busy: a busy
 * connection pool must not get the instance restarted, because a restart runs
 * migrations against the same busy database and keeps the site down longer.
 * The database state is reported for diagnostics but never fails the check.
 */
export async function GET() {
  const db = await Promise.race([
    prisma.$queryRaw`SELECT 1`.then(
      () => "ok",
      () => "error",
    ),
    new Promise<string>((resolve) => setTimeout(() => resolve("slow"), 2000)),
  ]);
  return NextResponse.json({ status: "ok", db, time: new Date().toISOString() });
}
