import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuth } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { audit } from "@/lib/services/activity";
import { toDateInput } from "@/lib/dates";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // no spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

/** Roster + invite codes as CSV (admin only, audited). */
export async function GET() {
  const auth = await getAuth();
  if (!auth || auth.activeRole !== "ADMIN") return new NextResponse(null, { status: 404 });
  const room = await getClassRoom();
  const kids = await prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { seatIndex: "asc" }, include: { invite: true, parent: { include: { user: true } } } });
  const rows = [
    ["שם פרטי", "שם משפחה", "יום הולדת", "קוד הזמנה", "סטטוס קוד", "מכשיר ילד", "שלב הרשמה", "הורה", "אימייל הורה", "כוכבים"],
    ...kids.map((k) => [k.firstName, k.lastName ?? "", toDateInput(k.birthday), k.invite?.code ?? "", k.invite?.status ?? "", k.invite?.childDeviceUsedAt ? "מחובר" : "", k.onboardingStep, k.parent?.user.displayName ?? "", k.parent?.user.email ?? "", k.stars]),
  ];
  await audit(auth.userId, "ROSTER_EXPORTED", room.id);
  const csv = "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="class-roster.csv"`, "Cache-Control": "no-store" } });
}
