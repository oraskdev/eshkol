import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";

export const metadata = { title: "דפי יצירה להדפסה" };

const SHEETS = [
  { key: "coloring", emoji: "🍇", title: "דף צביעה: אשכול הענבים", text: "הסמל של בית הספר — צובעים בכל הצבעים!" },
  { key: "letters", emoji: "✏️", title: "כותבים אותיות", text: "מתאמנים על כתיבת אותיות האלף־בית." },
  { key: "math", emoji: "➕", title: "דף חשבון", text: "תרגילי חיבור וחיסור עד 10." },
  { key: "maze", emoji: "🧭", title: "מחברים נקודות", text: "מחברים את המספרים ומגלים ציור." },
];

export default async function PrintHub() {
  const { room } = await getWorldContext();
  const extra = await prisma.generatedContent.findMany({ where: { classRoomId: room.id, status: "PUBLISHED", kind: { in: ["coloring", "quiz"] } }, orderBy: { createdAt: "desc" }, take: 10 });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🖨️ דפי יצירה להדפסה</h1>
      <p className="text-ink/70">בוחרים דף, מדפיסים עם אמא או אבא — ויוצרים בלי מסך!</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {SHEETS.map((s) => (
          <li key={s.key}>
            <Link href={`/world/print/${s.key}`} className="card3d flex items-center gap-3 p-4 transition-transform active:scale-95">
              <span className="text-5xl">{s.emoji}</span>
              <span>
                <b className="block font-display text-xl">{s.title}</b>
                <span className="text-ink/70">{s.text}</span>
              </span>
            </Link>
          </li>
        ))}
        {extra.map((g) => (
          <li key={g.id}>
            <Link href={`/world/print/extra-${g.id}`} className="card3d flex items-center gap-3 p-4 transition-transform active:scale-95">
              <span className="text-5xl">{g.kind === "quiz" ? "❓" : "🎨"}</span>
              <span>
                <b className="block font-display text-xl">{g.title}</b>
                <span className="text-ink/70">{g.kind === "quiz" ? "חידון מהמורה" : "רעיון ליצירה"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
