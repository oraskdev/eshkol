import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/services/activity";
import { accountWhere, parseAccountQuery } from "@/lib/growth/accounts-filter";

/** Aggregate-only CSV (day × signup method × verification). No e-mails or identifiers. */
export async function GET(req: Request) {
  const auth = await getAuth();
  if (!auth || auth.activeRole !== "ADMIN" || !auth.isSuperAdmin) return new NextResponse(null, { status: 404 });
  const f = parseAccountQuery(Object.fromEntries(new URL(req.url).searchParams));
  const rows = await prisma.learningAccount.findMany({ where: accountWhere(f), select: { createdAt: true, signupMethod: true, verifiedAt: true, qaSynthetic: true } });
  const counts = new Map<string, number>();
  for (const r of rows) {
    const k = [r.createdAt.toISOString().slice(0, 10), r.signupMethod ?? "unknown", r.verifiedAt ? "verified" : "unverified", r.qaSynthetic ? "qa" : "regular"].join(",");
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const body = ["day,signup_method,verification,classification,accounts", ...[...counts].sort().map(([k, n]) => `${k},${n}`)].join("\r\n");
  await audit(auth.userId, "LEARNING_ACCOUNTS_AGGREGATE_EXPORTED", undefined, { rows: counts.size });
  return new NextResponse("﻿" + body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="learning-accounts-summary.csv"', "Cache-Control": "private, no-store" } });
}
