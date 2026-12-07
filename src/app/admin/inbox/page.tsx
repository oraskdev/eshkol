import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { emailEnabled, mailDomain } from "@/lib/email";
import { findGuide } from "@/lib/activity-guides";
import { SALES } from "@/lib/public-site";
import { baseSubject } from "@/lib/inbox";
import { formatHeDateTime } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { EmptyState } from "@/components/ui/EmptyState";
import { composeAction, deleteThreadAction, markUnreadAction, replyAction, setOrderStatus } from "./actions";

export const metadata = { title: "תיבת דואר" };
export const dynamic = "force-dynamic";

/** Original formatting is shown in a script-less, network-less sandbox. */
function safeDoc(html: string): string {
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><base target="_blank"><body style="font-family:Arial,sans-serif;font-size:15px;margin:12px">${html}`;
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ t?: string; new?: string; html?: string }> }) {
  await requireZone("admin");
  const sp = await searchParams;
  const domain = mailDomain();
  const receiving = !!process.env.RESEND_WEBHOOK_SECRET && !!domain;

  // Thread list: newest message of each conversation.
  const latest = await prisma.inboxMessage.findMany({ orderBy: { createdAt: "desc" }, distinct: ["threadKey"], take: 80 });
  const unread = await prisma.inboxMessage.groupBy({ by: ["threadKey"], where: { direction: "IN", isRead: false }, _count: true });
  const sales = await prisma.inboxMessage.groupBy({
    by: ["salesTopic"], where: { direction: "IN", salesTopic: { not: null } }, _count: { _all: true, orderedAt: true },
  });
  const unreadBy = new Map(unread.map((u) => [u.threadKey, u._count]));
  const thread = sp.t ? await prisma.inboxMessage.findMany({ where: { threadKey: sp.t }, orderBy: { createdAt: "asc" } }) : [];
  if (thread.length) await prisma.inboxMessage.updateMany({ where: { threadKey: sp.t, direction: "IN", isRead: false }, data: { isRead: true } });
  const counterpart = thread.find((m) => m.direction === "IN") ?? thread[0];
  const canReply = thread.some((m) => m.direction === "IN");

  return (
    <div className="flex flex-col gap-4" data-no-nikud>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold text-grape-800">📬 תיבת דואר</h1>
        <Link prefetch={false} href="/admin/inbox?new=1" className="btn3d btn-sm">✏️ הודעה חדשה</Link>
      </div>
      {!emailEnabled() || !receiving ? (
        <p className="rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
          {!emailEnabled() ? "שליחת מיילים לא מוגדרת (RESEND_API_KEY)." : "קבלת מיילים לא מוגדרת (RESEND_WEBHOOK_SECRET / EMAIL_FROM)."} ראו README ← Inbox.
        </p>
      ) : (
        <p className="text-sm text-ink/60">כאן מופיעות פניות מטופס האתר והודעות דוא״ל נכנסות. למכירות: <b dir="ltr">{SALES}</b>. בוחרים שיחה כדי להשיב במייל.</p>
      )}

      {sales.length > 0 && <details className="card3d p-3">
        <summary className="cursor-pointer font-bold">פניות מהאתר והזמנות לפי פעילות</summary>
        <table className="mt-3 w-full text-start"><thead><tr><th scope="col">פעילות</th><th scope="col">פניות</th><th scope="col">הפכו להזמנה</th></tr></thead>
          <tbody>{sales.map((row) => <tr key={row.salesTopic}><th scope="row">{findGuide(row.salesTopic)?.occasion ?? "פנייה כללית"}</th><td className="text-center">{row._count._all}</td><td className="text-center">{row._count.orderedAt}</td></tr>)}</tbody>
        </table>
        {sales.reduce((sum, row) => sum + row._count._all, 0) >= 10 && <p className="mt-3 text-sm">אילו שאלות חזרו בפניות האחרונות? כדאי להוסיף בדף הבית תשובה לשאלה שהכי הרבה ועדים שאלו.</p>}
      </details>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Panel className={sp.t || sp.new ? "hidden lg:block" : ""}>
          {latest.length === 0 ? <p className="py-6 text-center text-ink/60">התיבה ריקה.</p> : (
            <ul className="flex max-h-[70dvh] flex-col gap-1 overflow-y-auto">
              {latest.map((m) => {
                const n = unreadBy.get(m.threadKey) ?? 0;
                const who = m.direction === "IN" ? m.fromName || m.fromAddr : `אל: ${m.toAddr}`;
                return (
                  <li key={m.id}>
                    <Link prefetch={false} href={`/admin/inbox?t=${encodeURIComponent(m.threadKey)}`} className={`block rounded-2xl border p-3 ${sp.t === m.threadKey ? "border-grape-500 bg-grape-50" : "border-grape-100 hover:bg-grape-50/60"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`truncate ${n ? "font-bold text-ink" : "font-semibold text-ink/80"}`} dir="auto">{who}</span>
                        {n > 0 && <span className="shrink-0 rounded-full bg-candy px-2 text-xs font-bold text-white">{n}</span>}
                      </div>
                      <div className={`truncate text-sm ${n ? "font-semibold" : ""}`} dir="auto">{baseSubject(m.subject)}</div>
                      <div className="flex justify-between gap-2 text-xs text-ink/50"><span className="truncate" dir="auto">{m.direction === "OUT" ? "↩ " : ""}{m.text.slice(0, 60)}</span><span className="shrink-0">{formatHeDateTime(m.createdAt)}</span></div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="min-w-0">
          {sp.new ? (
            <Panel title="✏️ הודעה חדשה">
              <Link prefetch={false} href="/admin/inbox" className="mb-3 inline-block text-sm underline lg:hidden">→ חזרה לתיבה</Link>
              <ActionForm action={composeAction} submit="שליחה ✉️">
                <div className="flex items-center gap-1" dir="ltr">
                  <input name="fromLocal" defaultValue="sales" maxLength={40} aria-label="כתובת השולח" className="field max-w-40 text-end" /><span className="text-ink/60">@{domain ?? "…"}</span>
                </div>
                <input name="to" type="email" dir="ltr" required placeholder="אל: name@example.com" className="field" />
                <input name="subject" required maxLength={200} placeholder="נושא" className="field" />
                <textarea name="text" required rows={8} maxLength={20000} placeholder="תוכן ההודעה" className="field text-base" />
              </ActionForm>
            </Panel>
          ) : thread.length === 0 ? (
            <div className="hidden lg:block"><EmptyState emoji="📭" title="בחרו שיחה" text="או כתבו הודעה חדשה." /></div>
          ) : (
            <Panel>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link prefetch={false} href="/admin/inbox" className="mb-1 inline-block text-sm underline lg:hidden">→ חזרה לתיבה</Link>
                  <h2 className="text-xl font-bold text-grape-800" dir="auto">{baseSubject(thread[0].subject)}</h2>
                  <p className="truncate text-sm text-ink/60" dir="ltr">{counterpart.direction === "IN" ? `${counterpart.fromName ?? ""} <${counterpart.fromAddr}>` : counterpart.toAddr}</p>
                </div>
                <div className="flex gap-1">
                  {canReply && <form action={markUnreadAction}><input type="hidden" name="threadKey" value={sp.t} /><button className="chip cursor-pointer">סימון כלא נקרא</button></form>}
                  <form action={deleteThreadAction}><input type="hidden" name="threadKey" value={sp.t} /><ConfirmButton message="למחוק את כל השיחה?" className="chip cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>
                </div>
              </div>
              <ol className="flex flex-col gap-3">
                {thread.map((m) => {
                  const files = Array.isArray(m.attachments) ? (m.attachments as { filename?: string }[]) : [];
                  const showHtml = sp.html === m.id && m.html;
                  return (
                    <li key={m.id} className={`rounded-2xl border p-3 ${m.direction === "OUT" ? "ms-6 border-emerald-200 bg-emerald-50" : "me-6 border-grape-100 bg-white"}`}>
                      <div className="mb-1 flex flex-wrap justify-between gap-2 text-xs text-ink/55">
                        <span dir="ltr">{m.direction === "OUT" ? `↩ ${m.fromAddr} → ${m.toAddr}` : `${m.fromAddr} → ${m.toAddr}`}</span>
                        <span>{m.direction === "IN" && !m.providerId && "טופס פנייה באתר · "}{formatHeDateTime(m.createdAt)}</span>
                      </div>
                      {showHtml ? (
                        <iframe title="תצוגת המייל המקורית" sandbox="" srcDoc={safeDoc(m.html!)} className="h-96 w-full rounded-xl border border-grape-100 bg-white" />
                      ) : (
                        <p className="whitespace-pre-wrap break-words" dir="auto">{m.text || "(ללא תוכן טקסט)"}</p>
                      )}
                      {m.salesTopic && <form action={setOrderStatus} className="mt-3 flex items-center gap-3 text-sm">
                        <input type="hidden" name="id" value={m.id} /><input type="hidden" name="ordered" value={m.orderedAt ? "no" : "yes"} />
                        {m.orderedAt && <b>הפכה להזמנה</b>}
                        <button className="chip cursor-pointer">{m.orderedAt ? "ביטול סימון הזמנה" : "סימון הפנייה כהזמנה"}</button>
                      </form>}
                      {files.length > 0 && <p className="mt-2 text-xs text-ink/60">📎 {files.map((f) => f.filename).join(", ")} <span className="text-ink/40">(קבצים מצורפים לא נשמרים באפליקציה)</span></p>}
                      {m.html && m.direction === "IN" && (
                        <Link prefetch={false} href={`/admin/inbox?t=${encodeURIComponent(m.threadKey)}${showHtml ? "" : `&html=${m.id}`}`} className="mt-2 inline-block text-xs text-grape-600 underline">{showHtml ? "תצוגת טקסט" : "הצגת העיצוב המקורי (מבודד, בלי תמונות חיצוניות)"}</Link>
                      )}
                    </li>
                  );
                })}
              </ol>
              {canReply ? (
                <div className="mt-4 border-t border-grape-100 pt-3">
                  <ActionForm action={replyAction} submit="שליחת תשובה ↩" resetOnOk>
                    <input type="hidden" name="threadKey" value={sp.t} />
                    <textarea name="text" required rows={5} maxLength={20000} placeholder={`תשובה אל ${counterpart.fromAddr}`} className="field text-base" />
                  </ActionForm>
                </div>
              ) : <p className="mt-3 text-sm text-ink/55">כשהנמען יענה, התשובה תופיע כאן.</p>}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
