import { PublicShell } from "@/components/ui/PublicShell";
import { REQUIRED_CONSENTS } from "@/lib/services/onboarding";
import { requireAuth } from "@/lib/auth/session";
import { ConsentForm } from "./ConsentForm";

export const metadata = { title: "הסכמת הורים" };

export default async function ConsentPage() {
  await requireAuth();
  return (
    <PublicShell title="הסכמת הורים" subtitle="הפרטיות של הילדים חשובה לנו מכול. קראו ואשרו בבקשה:" emoji="🛡️" step={4} wide>
      <ConsentForm items={REQUIRED_CONSENTS} />
    </PublicShell>
  );
}
