import { PublicShell } from "@/components/ui/PublicShell";
import { requireAuth } from "@/lib/auth/session";
import { PhotoForm } from "./PhotoForm";

export const metadata = { title: "תמונה" };

export default async function PhotoPage() {
  await requireAuth();
  return (
    <PublicShell title="תמונה של הילד/ה" subtitle="לפי התמונה תבחרו בשלב הבא דמות מצוירת שדומה לילד/ה" emoji="🖼️" step={5}>
      <PhotoForm />
    </PublicShell>
  );
}
