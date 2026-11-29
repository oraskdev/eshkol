import { StaffShell } from "@/components/staff/StaffShell";
import { requireZone } from "@/lib/auth/session";
import { getBrand } from "@/lib/classroom";

const NAV = [
  { href: "/teacher", label: "לוח המורה", emoji: "🏠" },
  { href: "/teacher/missions", label: "משימות", emoji: "🎯" },
  { href: "/teacher/announcements", label: "הודעות", emoji: "📣" },
  { href: "/teacher/birthdays", label: "ימי הולדת וחגיגות", emoji: "🎂" },
  { href: "/teacher/progress", label: "התקדמות הכיתה", emoji: "📈" },
];

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireZone("teacher");
  const brand = await getBrand();
  const extra = [{ href: "/world", label: "תצוגת ילדים", emoji: "👀" }, ...(auth.role === "ADMIN" ? [{ href: "/admin", label: "ניהול", emoji: "🛠️" }] : [])];
  return (
    <StaffShell brandName={brand.appNameHe} zoneLabel="מורה" nav={NAV} userName={auth.displayName} extra={extra}>
      {children}
    </StaffShell>
  );
}
