import { redirect } from "next/navigation";
import { PublicShell } from "@/components/ui/PublicShell";
import { SubmitButton } from "@/components/ui/forms";
import { ConfettiOnMount } from "@/components/ui/Confetti";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { EggArt } from "@/components/pet/PetArt";
import { requireAuth } from "@/lib/auth/session";
import { getBrand, ownChildren } from "@/lib/classroom";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { enterWorldAction } from "../actions";

export const metadata = { title: "מוכנים!" };

export default async function DonePage() {
  const auth = await requireAuth();
  const child = (await ownChildren(auth)).find((c) => c.onboardingStep < 5);
  if (!child) redirect("/world");
  const brand = await getBrand();
  return (
    <PublicShell title={`${child.nickname || child.firstName}, הכול מוכן!`} subtitle="ביצת מסתורין מחכה לך בפנים… מי יבקע ממנה?">
      <ConfettiOnMount />
      <div className="mb-6 flex items-end justify-center gap-2">
        <ChildAvatar config={parseAvatarConfig(child.avatarConfig, child.id)} uniform={brand} size={140} className="animate-float drop-shadow-xl" />
        <div className="animate-wiggle"><EggArt size={110} /></div>
      </div>
      <form action={enterWorldAction} className="flex justify-center">
        <SubmitButton className="btn3d btn-sun text-2xl">נכנסים לעולם! 🚀</SubmitButton>
      </form>
    </PublicShell>
  );
}
