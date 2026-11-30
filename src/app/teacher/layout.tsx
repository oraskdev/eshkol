import { StaffShell } from "@/components/staff/StaffShell";
import { requireZone } from "@/lib/auth/session";
import { getBrand } from "@/lib/classroom";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { TEACHER_CAPS } from "@/lib/teacher-permissions";

const NAV = [
  { href: "/teacher", label: "לוח המורה", emoji: "🏠" },
  { href: "/teacher/missions", label: "משימות", emoji: "🎯" },
  { href: "/teacher/announcements", label: "הודעות", emoji: "📣" },
  { href: "/teacher/vacations", label: "לוח חופשות", emoji: "📅" },
  { href: "/teacher/birthdays", label: "ימי הולדת וחגיגות", emoji: "🎂" },
  { href: "/teacher/progress", label: "התקדמות הכיתה", emoji: "📈" },
];

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireZone("teacher");
  const brand = await getBrand();
  const caps = await getTeacherCaps(auth.role);
  const allowedList = TEACHER_CAPS.filter((c) => caps[c.key]).map((c) => c.labelHe);
  const extra = [{ href: "/world", label: "תצוגת ילדים", emoji: "👀" }, ...(auth.role === "ADMIN" ? [{ href: "/admin", label: "ניהול", emoji: "🛠️" }] : [])];
  return (
    <StaffShell brandName={brand.appNameHe} zoneLabel="מורה" nav={NAV} userName={auth.displayName} extra={extra}>
      {auth.role === "TEACHER" && (
        <p className="mb-4 rounded-2xl bg-sky-50 px-4 py-2.5 text-sm text-sky-900">
          👀 <b>אזור המורה — בעיקר לצפייה.</b>{" "}
          {allowedList.length ? <>מה שאפשר לשנות מכאן: {allowedList.join(" · ")}.</> : <>כרגע אין אפשרות לבצע שינויים מכאן.</>} כל השאר מנוהל על ידי מנהל/ת הכיתה.
        </p>
      )}
      {children}
    </StaffShell>
  );
}
