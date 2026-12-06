import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { GAMES, getZone } from "@/lib/games/registry";
import { STORY_THEMES, STORY_TYPE_HE } from "@/lib/story-themes";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { deleteGeneratedAction, deleteStoryAction, saveStoryAction, toggleGameAction, toggleGeneratedAction, toggleStoryAction } from "../actions";

export const metadata = { title: "תוכן ומשחקים" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireZone("admin");
  const room = await getClassRoom();
  const { edit } = await searchParams;
  const [stories, games, generated] = await Promise.all([
    prisma.story.findMany({ where: { classRoomId: room.id }, orderBy: { createdAt: "desc" }, include: { forChild: { select: { firstName: true } }, _count: { select: { views: true } } } }),
    prisma.game.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.generatedContent.findMany({ where: { classRoomId: room.id }, orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  const editing = edit ? stories.find((s) => s.id === edit) : undefined;
  const enabled = new Map(games.map((g) => [g.slug, g.isEnabled]));
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">📚 תוכן ומשחקים</h1>
      <div className="flex flex-wrap gap-2">
        <Link prefetch={false} href="/teacher/missions" className="chip">🎯 ניהול משימות</Link>
        <Link prefetch={false} href="/teacher/announcements" className="chip">📣 ניהול הודעות</Link>
        <Link prefetch={false} href="/admin/ai" className="chip">✨ יצירה עם AI</Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title={editing ? "✏️ עריכת סיפור" : "➕ סיפור חדש"}>
          <ActionForm key={editing?.id ?? "new"} action={saveStoryAction} submit="שמירה" resetOnOk={!editing}>
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <div className="grid grid-cols-[5rem_1fr] gap-2">
              <input name="coverEmoji" defaultValue={editing?.coverEmoji ?? "📖"} maxLength={8} aria-label="אימוג׳י" className="field text-center" />
              <input name="title" required maxLength={80} defaultValue={editing?.title} placeholder="כותרת הסיפור" className="field" />
            </div>
            <input name="summary" maxLength={200} defaultValue={editing?.summary} placeholder="משפט תקציר" className="field" />
            <textarea name="content" required rows={9} maxLength={6000} defaultValue={editing?.content} placeholder="הסיפור… (שורה ריקה בין פסקאות)" className="field text-base" />
            <div className="grid gap-2 sm:grid-cols-2">
              <select name="type" defaultValue={editing?.type ?? "STORY"} className="field" aria-label="סוג">{Object.entries(STORY_TYPE_HE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <select name="coverTheme" defaultValue={editing?.coverTheme ?? "class"} className="field" aria-label="עיצוב כריכה">{Object.entries(STORY_THEMES).map(([k, v]) => <option key={k} value={k}>כריכה: {v.nameHe}</option>)}</select>
            </div>
            <input name="videoUrl" dir="ltr" maxLength={500} defaultValue={editing?.videoUrl ?? ""} placeholder="https://…/video.mp4 (לא חובה)" className="field text-base" />
            <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="publish" defaultChecked={editing ? editing.status === "PUBLISHED" : true} className="size-5" /> לפרסם לילדים</label>
            <label className="flex items-center gap-2 text-sm text-ink/70"><input type="checkbox" name="force" className="size-4" /> לפרסם בכל זאת אם בדיקת ההתאמה לילדים מתריעה</label>
          </ActionForm>
          {editing && <Link prefetch={false} href="/admin/content" className="mt-2 inline-block text-sm underline">ביטול עריכה</Link>}
        </Panel>
        <Panel title={`📖 סיפורים (${stories.length})`}>
          {stories.length === 0 ? <p className="text-ink/60">עוד אין סיפורים. אפשר להוסיף תוכן דוגמה ב״נתוני דוגמה״.</p> : (
            <ul className="flex max-h-[42rem] flex-col gap-2 overflow-y-auto">
              {stories.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-2 rounded-2xl border border-grape-100 p-3">
                  <div>
                    <b>{s.coverEmoji} {s.title}</b>{" "}
                    <span className={`rounded px-1.5 text-xs font-bold ${s.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>{s.status === "PUBLISHED" ? "מפורסם" : "טיוטה"}</span>
                    {s.aiGenerated && <span className="ms-1 rounded bg-violet-100 px-1.5 text-xs font-bold text-violet-700">AI</span>}
                    {s.forChild && <span className="ms-1 rounded bg-pink-100 px-1.5 text-xs font-bold text-pink-700">אישי ל{s.forChild.firstName}</span>}
                    <p className="text-sm text-ink/65">{s.summary}</p>
                    <p className="text-xs text-ink/45">{STORY_TYPE_HE[s.type]} · {s._count.views} צפיות</p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <Link prefetch={false} href={`/admin/content?edit=${s.id}`} className="chip">עריכה</Link>
                    <form action={toggleStoryAction}><input type="hidden" name="id" value={s.id} /><button className="chip w-full cursor-pointer">{s.status === "PUBLISHED" ? "הסתרה" : "פרסום"}</button></form>
                    <form action={deleteStoryAction}><input type="hidden" name="id" value={s.id} /><ConfirmButton message="למחוק את הסיפור?" className="chip w-full cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="🎮 משחקים — הפעלה / כיבוי">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((g) => {
            const on = enabled.get(g.slug) !== false;
            return (
              <li key={g.slug} className={`flex items-center justify-between gap-2 rounded-2xl border border-grape-100 p-2.5 ${on ? "" : "opacity-50"}`}>
                <span><b>{g.emoji} {g.titleHe}</b><br /><span className="text-xs text-ink/55">{getZone(g.zone)?.nameHe} · {g.playable ? "פעיל" : "בקרוב"}</span></span>
                <form action={toggleGameAction}><input type="hidden" name="slug" value={g.slug} /><button className={`chip cursor-pointer ${on ? "bg-emerald-100" : ""}`}>{on ? "מוצג" : "מוסתר"}</button></form>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-ink/55">{GAMES.filter((g) => g.playable).length} משחקים פעילים מתוך {GAMES.length} משבצות. הוספת משחק חדש: ראו README.</p>
      </Panel>
      <Panel title="🧩 תכנים נוספים (ברכות, חידונים, דפי צביעה)">
        {generated.length === 0 ? <p className="text-ink/60">תכנים שנוצרו בכלי ה־AI יופיעו כאן לבדיקה לפני פרסום.</p> : (
          <ul className="flex flex-col gap-2">
            {generated.map((g) => (
              <li key={g.id} className="rounded-2xl border border-grape-100 p-3">
                <div className="flex items-start justify-between gap-2">
                  <b>{{ greeting: "💌", quiz: "❓", coloring: "🎨" }[g.kind] ?? "🧩"} {g.title} <span className={`rounded px-1.5 text-xs ${g.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>{g.status === "PUBLISHED" ? "מפורסם בדפי היצירה" : "טיוטה"}</span></b>
                  <div className="flex gap-1">
                    {g.kind !== "greeting" && <form action={toggleGeneratedAction}><input type="hidden" name="id" value={g.id} /><button className="chip cursor-pointer">{g.status === "PUBLISHED" ? "הסתרה" : "פרסום"}</button></form>}
                    <form action={deleteGeneratedAction}><input type="hidden" name="id" value={g.id} /><ConfirmButton message="למחוק?" className="chip cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>
                  </div>
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-ink/75">{g.body}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
