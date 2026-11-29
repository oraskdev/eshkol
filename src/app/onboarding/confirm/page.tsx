import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PublicShell } from "@/components/ui/PublicShell";
import { SubmitButton } from "@/components/ui/forms";
import { readInviteCookie } from "@/lib/onboarding-cookie";
import { confirmChildAction } from "../actions";

export const metadata = { title: "אישור" };

export default async function ConfirmPage() {
  const inviteId = await readInviteCookie();
  if (!inviteId) redirect("/invite?e=expired");
  const invite = await prisma.inviteCode.findUnique({ where: { id: inviteId }, include: { child: { include: { classRoom: true } } } });
  if (!invite || invite.status !== "ACTIVE") redirect("/invite?e=expired");
  return (
    <PublicShell title="מצאנו את ההזמנה!" emoji="🎉" step={2}>
      <div className="mb-5 rounded-3xl bg-grape-50 p-5 text-center">
        <p className="text-ink/70">הקוד הזה שייך ל־</p>
        <p className="font-display text-4xl font-bold text-grape-700">{invite.child.firstName}</p>
        <p className="text-ink/70">מכיתה {invite.child.classRoom.className}</p>
      </div>
      <p className="mb-4 text-center text-lg font-semibold">האם זה הילד/ה שלך?</p>
      <form action={confirmChildAction} className="flex flex-col gap-3">
        <button name="answer" value="yes" className="btn3d btn-leaf">כן, זה אנחנו! 💚</button>
        <button name="answer" value="no" className="btn3d btn-ghost btn-sm">לא, זה לא הילד/ה שלי</button>
      </form>
    </PublicShell>
  );
}
