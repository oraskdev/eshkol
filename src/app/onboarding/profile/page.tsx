import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PublicShell } from "@/components/ui/PublicShell";
import { requireAuth } from "@/lib/auth/session";
import { getBrand, ownChildren } from "@/lib/classroom";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { ProfileForm } from "./ProfileForm";

export const metadata = { title: "הדמות שלי" };

export default async function ProfilePage() {
  const auth = await requireAuth();
  const child = (await ownChildren(auth)).find((c) => c.onboardingStep < 5);
  if (!child) redirect("/world");
  const [brand, photo] = await Promise.all([getBrand(), prisma.childPhotoAsset.findFirst({ where: { childId: child.id } })]);
  return (
    <PublicShell title={`הדמות של ${child.firstName}`} subtitle="בוחרים יחד דמות מצוירת שדומה לילד/ה" emoji="🧒" step={6} wide>
      <ProfileForm firstName={child.firstName} initial={parseAvatarConfig(child.avatarConfig, child.id)} uniform={brand} photoUrl={photo ? `/api/files/photo/${child.id}?v=${photo.id}` : null} />
    </PublicShell>
  );
}
