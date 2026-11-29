import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { childName } from "@/lib/display";
import { formatHeDate } from "@/lib/dates";
import { GrapeMark } from "@/components/brand/Logo";
import { PrintButton } from "@/components/ui/PrintButton";

const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת".split("");

function Sheet({ title, name, brand, children }: { title: string; name: string; brand: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-pop print:max-w-none print:rounded-none print:p-0 print:shadow-none">
      <header className="mb-4 flex items-center justify-between border-b-2 border-dashed border-ink/30 pb-2">
        <span className="flex items-center gap-2 font-display text-lg font-semibold"><GrapeMark size={36} /> {brand}</span>
        <span className="font-display">שם: <b>{name}</b></span>
      </header>
      <h1 className="mb-4 text-center text-3xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

function ColoringGrapes() {
  const grapes = [[70, 90], [110, 90], [150, 90], [190, 90], [90, 125], [130, 125], [170, 125], [110, 160], [150, 160], [130, 195]];
  return (
    <svg viewBox="0 0 260 250" className="mx-auto w-full max-w-md" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M130 68 C130 45 138 32 152 24" />
      <path d="M136 52 C160 20 215 26 226 58 C200 80 158 76 136 52 Z" />
      <path d="M146 52 C170 44 196 46 218 58" strokeWidth="2" />
      {grapes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="21" />
      ))}
      <path d="M40 232 q 20 -14 40 0 t 40 0 t 40 0 t 40 0 t 40 0" strokeWidth="2" />
    </svg>
  );
}

function mathRows(seed: number) {
  let s = seed;
  const rnd = (n: number) => ((s = (s * 9301 + 49297) % 233280), Math.floor((s / 233280) * n));
  return Array.from({ length: 12 }, (_, i) => {
    if (i % 2 === 0) {
      const a = 1 + rnd(8);
      return `${a} + ${1 + rnd(10 - a)} = ___`;
    }
    const a = 3 + rnd(8);
    return `${a} − ${1 + rnd(a - 1)} = ___`;
  });
}

function DotToDot() {
  // a star
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 100 : 42;
    const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    return [130 + r * Math.cos(a), 125 + r * Math.sin(a)];
  });
  return (
    <svg viewBox="0 0 260 250" className="mx-auto w-full max-w-md">
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.5" fill="#111" />
          <text x={x + (x > 130 ? 8 : -8)} y={y - 7} fontSize="13" textAnchor="middle" fontWeight="700">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

export default async function PrintSheet({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const { room, child } = await getWorldContext();
  const name = childName(child);
  let body: React.ReactNode;

  if (key === "coloring") {
    body = (
      <Sheet title="צובעים את אשכול הענבים 🍇" name={name} brand={room.appNameHe}>
        <ColoringGrapes />
        <p className="mt-3 text-center text-lg">כמה ענבים יש באשכול? ______</p>
      </Sheet>
    );
  } else if (key === "letters") {
    body = (
      <Sheet title="כותבים אותיות ✏️" name={name} brand={room.appNameHe}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          {LETTERS.slice(0, 12).map((l) => (
            <div key={l} className="flex items-end gap-3 border-b-2 border-dotted border-ink/50 pb-1">
              <span className="font-display text-5xl font-bold">{l}</span>
              <span className="font-display text-5xl font-bold text-ink/15">{l} {l} {l}</span>
            </div>
          ))}
        </div>
      </Sheet>
    );
  } else if (key === "math") {
    body = (
      <Sheet title="דף חשבון ➕➖" name={name} brand={room.appNameHe}>
        <ol className="grid grid-cols-2 gap-x-8 gap-y-5 text-3xl font-semibold" dir="ltr">
          {mathRows(child.id.length * 7 + new Date().getUTCDate()).map((r, i) => (
            <li key={i} className="font-display">{r}</li>
          ))}
        </ol>
        <p className="mt-6 text-center text-lg">⭐ כל הכבוד! צבעו כוכב על כל תרגיל שפתרתם.</p>
      </Sheet>
    );
  } else if (key === "maze") {
    body = (
      <Sheet title="מחברים את הנקודות מ־1 עד 10 ⭐" name={name} brand={room.appNameHe}>
        <DotToDot />
        <p className="mt-3 text-center text-lg">מה יצא? ______ עכשיו אפשר לצבוע!</p>
      </Sheet>
    );
  } else if (key.startsWith("certificate-")) {
    const award = await prisma.childAchievement.findFirst({ where: { childId: child.id, achievement: { key: key.slice(12), isCertificate: true } }, include: { achievement: true } });
    if (!award) notFound();
    const teacher = room.teachers[0];
    body = (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border-[10px] border-double border-amber-500 bg-gradient-to-b from-amber-50 to-white p-8 text-center shadow-pop print:shadow-none">
        <GrapeMark size={90} className="mx-auto" />
        <p className="font-display text-xl text-amber-800">{room.appNameHe} · {room.schoolName}</p>
        <h1 className="my-3 text-5xl font-bold text-amber-900">{award.achievement.emoji} {award.achievement.titleHe}</h1>
        <p className="text-xl">מוענקת באהבה ל־</p>
        <p className="my-2 font-display text-5xl font-bold text-grape-700">{name}</p>
        <p className="text-xl">{award.achievement.descriptionHe}</p>
        <div className="mt-8 flex justify-between text-lg">
          <span>{formatHeDate(award.awardedAt, true)}</span>
          <span>{teacher ? `${teacher.title} ${teacher.displayName}` : ""} ✍️</span>
        </div>
      </div>
    );
  } else if (key.startsWith("extra-")) {
    const g = await prisma.generatedContent.findFirst({ where: { id: key.slice(6), classRoomId: room.id, status: "PUBLISHED" } });
    if (!g) notFound();
    body = (
      <Sheet title={g.title} name={name} brand={room.appNameHe}>
        <p className="whitespace-pre-line text-xl leading-loose">{g.body.split("PROMPT:")[0]}</p>
        {g.kind === "coloring" && <div className="mt-4 h-80 rounded-2xl border-4 border-dashed border-ink/40" />}
      </Sheet>
    );
  } else notFound();

  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex items-center justify-between">
        <Link href={key.startsWith("certificate-") ? "/world/achievements" : "/world/print"} className="chip">→ חזרה</Link>
        <PrintButton />
      </div>
      {body}
    </div>
  );
}
