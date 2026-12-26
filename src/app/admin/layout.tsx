import { StaffShell } from "@/components/staff/StaffShell";
import { requireZone } from "@/lib/auth/session";
import { getBrand } from "@/lib/classroom";
import { prisma } from "@/lib/db";
import { waitingCount } from "@/lib/tutors/ads";
import { reportedCount } from "@/lib/tutors/contact";

const NAV = [
  { href: "/admin", label: "לוח בקרה", emoji: "📊" },
  { href: "/admin/students", label: "תלמידים", emoji: "🧒" },
  { href: "/admin/invites", label: "קודי הזמנה", emoji: "🎟️" },
  { href: "/admin/teachers", label: "מורים ומנהלים", emoji: "🧑‍🏫" },
  { href: "/admin/content", label: "תוכן ומשחקים", emoji: "📚" },
  { href: "/admin/ai", label: "כלי AI", emoji: "✨" },
  { href: "/admin/analytics", label: "נתונים ומשתמשים", emoji: "📈" },
  { href: "/admin/learning", label: "למידה ציבורית", emoji: "📖" },
  { href: "/admin/visitors", label: "תנועה באתר · חי", emoji: "👣" },
  { href: "/admin/inbox", label: "דואר", emoji: "📬" },
  { href: "/admin/settings", label: "מיתוג והגדרות", emoji: "🎨" },
  { href: "/admin/privacy", label: "פרטיות ומחיקה", emoji: "🛡️" },
  { href: "/admin/demo", label: "נתוני דוגמה", emoji: "🧪" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireZone("admin");
  const brand = await getBrand();
  const unread = await prisma.inboxMessage.count({ where: { direction: "IN", isRead: false } });
  const tutors = auth.isSuperAdmin ? (await Promise.all([waitingCount(), reportedCount()])).reduce((a, b) => a + b) : 0;
  const nav = (auth.isSuperAdmin ? [{ href: "/admin/growth", label: "מרכז הצמיחה הארצי", emoji: "📈" }, { href: "/admin/growth/tutors", label: tutors ? `מורים פרטיים (${tutors})` : "מורים פרטיים", emoji: "🎓" }, ...NAV] : NAV).map((n) => (n.href === "/admin/inbox" && unread ? { ...n, label: `דואר (${unread})` } : n));
  return (
    <StaffShell brandName={brand.appNameHe} zoneLabel={auth.isSuperAdmin ? "ניהול ראשי" : "ניהול"} nav={nav} userName={auth.displayName}
      extra={[{ href: "/world", label: "העולם", emoji: "🌍" }, { href: "/teacher", label: "מורה", emoji: "🧑‍🏫" }, { href: "/parent", label: "הורה", emoji: "👤" }]}>
      {children}
    </StaffShell>
  );
}
