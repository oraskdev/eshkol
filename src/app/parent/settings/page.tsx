import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom, ownChildren } from "@/lib/classroom";
import { REQUIRED_CONSENTS } from "@/lib/services/onboarding";
import { aiAvatarEnabled } from "@/lib/avatar/pipeline";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { childName } from "@/lib/display";
import { formatHeDate, toDateInput } from "@/lib/dates";
import { AvatarBuilder } from "@/components/avatar/AvatarBuilder";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { EmptyState } from "@/components/ui/EmptyState";
import { aiAvatarAction, changePasswordAction, resetChildDeviceAction, deletePhotoAction, deletionRequestAction, sharedDisplayAction, updateProfileAction, uploadPhotoAction } from "../actions";

export const metadata = { title: "הגדרות הורה" };

export default async function ParentSettings() {
  const auth = await requireZone("parent");
  const room = await getClassRoom();
  const child = (await ownChildren(auth))[0];
  if (!child) return <EmptyState emoji="🧒" title="אין ילד/ה מקושר/ת לחשבון" />;
  const [photo, consents, requests] = await Promise.all([
    prisma.childPhotoAsset.findFirst({ where: { childId: child.id }, orderBy: { createdAt: "desc" } }),
    prisma.consentRecord.findMany({ where: { childId: child.id, revokedAt: null, granted: true }, orderBy: { createdAt: "asc" } }),
    prisma.deletionRequest.findMany({ where: { childId: child.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const invite = await prisma.inviteCode.findUnique({ where: { childId: child.id } });
  const hidden = <input type="hidden" name="childId" value={child.id} />;
  const photoUrl = photo ? `/api/files/photo/${child.id}?v=${photo.id}` : null;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">⚙️ הגדרות · {childName(child)}</h1>

      <section className="card3d p-4">
        <h2 className="mb-3 text-xl font-bold text-grape-800">🧒 הדמות והפרופיל</h2>
        <ActionForm action={updateProfileAction} submit="שמירת הפרופיל" className="flex flex-col gap-4">
          {hidden}
          <AvatarBuilder initial={parseAvatarConfig(child.avatarConfig, child.id)} uniform={room} photoUrl={photoUrl} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="nickname">כינוי</label>
              <input id="nickname" name="nickname" defaultValue={child.nickname ?? ""} maxLength={20} placeholder={child.firstName} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="birthday">יום הולדת</label>
              <input id="birthday" name="birthday" type="date" defaultValue={toDateInput(child.birthday)} className="field" />
            </div>
          </div>
        </ActionForm>
      </section>

      <section className="card3d p-4">
        <h2 className="mb-1 text-xl font-bold text-grape-800">📷 התמונה</h2>
        <p className="mb-3 text-sm text-ink/65">התמונה המקורית גלויה רק לכם ולמנהל המערכת. היא לא מוצגת לילדים או למשפחות אחרות.</p>
        <div className="flex flex-wrap items-start gap-4">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="התמונה שהועלתה" className="size-28 rounded-3xl border-4 border-white object-cover shadow-soft" />
          ) : (
            <div className="flex size-28 items-center justify-center rounded-3xl bg-grape-50 text-4xl">📷</div>
          )}
          <div className="flex flex-1 flex-col gap-3">
            <ActionForm action={uploadPhotoAction} submit={photo ? "החלפת התמונה" : "העלאת תמונה"}>
              {hidden}
              <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required className="field text-sm" />
            </ActionForm>
            {photo && (
              <form action={deletePhotoAction}>
                {hidden}
                <ConfirmButton message="למחוק את התמונה לצמיתות?" className="text-sm font-semibold text-rose-600 underline">מחיקת התמונה עכשיו</ConfirmButton>
              </form>
            )}
            {aiAvatarEnabled() && photo && (
              <ActionForm action={aiAvatarAction} submit="✨ יצירת דמות מצוירת מהתמונה (AI)" submitClass="btn3d btn-candy btn-sm self-start">
                {hidden}
                <p className="text-xs text-ink/60">התמונה תישלח לשירות AI חיצוני לצורך יצירת הדמות בלבד.</p>
              </ActionForm>
            )}
          </div>
        </div>
      </section>

      {invite && invite.status === "USED" && (
        <section className="card3d p-4">
          <h2 className="mb-1 text-xl font-bold text-grape-800">📱 המכשיר של {childName(child)}</h2>
          {invite.childDeviceUsedAt ? (
            <>
              <p className="mb-3 text-ink/75">✅ מכשיר של הילד/ה מחובר (מאז {formatHeDate(invite.childDeviceUsedAt, true)}). הוא נעול במצב ילדים — בלי גישה לאזור ההורים, לתמונה או להגדרות.</p>
              <form action={resetChildDeviceAction}>
                {hidden}
                <ConfirmButton message="לנתק את המכשיר של הילד/ה? אחר כך אפשר יהיה לחבר מכשיר מחדש עם אותו קוד." className="btn3d btn-ghost btn-sm">ניתוק המכשיר ואיפוס הקוד</ConfirmButton>
              </form>
            </>
          ) : (
            <>
              <p className="text-ink/75">רוצים שהילד/ה ייכנס/תיכנס גם מהטלפון או מהטאבלט שלו/ה? פותחים שם את האתר, לוחצים ״יש לי קוד הזמנה״ ומקלידים שוב את הקוד שלכם:</p>
              <p dir="ltr" className="my-2 text-center font-mono text-2xl font-bold tracking-widest text-grape-700">{invite.code}</p>
              <p className="text-sm text-ink/60">הקוד יעבוד שם פעם אחת. המכשיר יהיה נעול במצב ילדים, בלי צורך בסיסמה ובלי גישה לאזור ההורים.</p>
            </>
          )}
        </section>
      )}

      <section className="card3d p-4">
        <h2 className="mb-2 text-xl font-bold text-grape-800">🛡️ הסכמות ופרטיות</h2>
        <ul className="mb-3 flex flex-col gap-1.5 text-sm">
          {REQUIRED_CONSENTS.map((c) => {
            const rec = consents.find((r) => r.type === c.type);
            return <li key={c.type}>{rec ? "✅" : "⬜"} {c.textHe} {rec && <span className="text-ink/45">({formatHeDate(rec.createdAt, true)})</span>}</li>;
          })}
        </ul>
        <form action={sharedDisplayAction} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-grape-50 p-3">
          {hidden}
          <input type="hidden" name="granted" value={child.sharedDisplay ? "0" : "1"} />
          <span className="max-w-md text-sm">
            <b>הצגת הדמות המצוירת למשפחות הכיתה:</b> {child.sharedDisplay ? "מאושר — שאר הכיתה רואה את הדמות שבחרתם." : "לא מאושר — שאר הכיתה רואה דמות כללית ושם פרטי בלבד."}
          </span>
          <button className={`btn3d btn-sm ${child.sharedDisplay ? "btn-ghost" : "btn-leaf"}`}>{child.sharedDisplay ? "ביטול האישור" : "אני מאשר/ת"}</button>
        </form>
      </section>

      <section className="card3d p-4">
        <h2 className="mb-1 text-xl font-bold text-grape-800">🗑️ בקשת מחיקת מידע</h2>
        <p className="mb-3 text-sm text-ink/65">אפשר לבקש למחוק רק את התמונות, או את כל המידע של הילד/ה (כולל החשבון וההתקדמות). הבקשה מגיעה למנהל הכיתה.</p>
        <ActionForm action={deletionRequestAction} submit="שליחת הבקשה" submitClass="btn3d btn-candy btn-sm self-start" resetOnOk>
          {hidden}
          <select name="scope" className="field" defaultValue="PHOTO_ONLY" aria-label="היקף המחיקה">
            <option value="PHOTO_ONLY">מחיקת התמונות בלבד</option>
            <option value="FULL">מחיקת כל המידע והחשבון</option>
          </select>
          <textarea name="reason" maxLength={500} rows={2} placeholder="הערה (לא חובה)" className="field" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" className="size-5" /> ידוע לי שמחיקה מלאה אינה ניתנת לשחזור</label>
        </ActionForm>
        {requests.length > 0 && (
          <ul className="mt-3 text-sm text-ink/70">
            {requests.map((r) => (
              <li key={r.id}>• {formatHeDate(r.createdAt, true)} — {r.scope === "FULL" ? "מחיקה מלאה" : "מחיקת תמונות"} — {r.status === "PENDING" ? "⏳ בטיפול" : r.status === "COMPLETED" ? "✅ בוצע" : "נדחה"}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="card3d p-4">
        <h2 className="mb-3 text-xl font-bold text-grape-800">🔑 החלפת סיסמה</h2>
        <ActionForm action={changePasswordAction} submit="החלפת סיסמה" resetOnOk>
          <input name="current" type="password" dir="ltr" placeholder="סיסמה נוכחית (ריק אם נכנסתם עם Google)" autoComplete="current-password" className="field" />
          <input name="next" type="password" dir="ltr" required minLength={8} placeholder="סיסמה חדשה (8+ תווים)" autoComplete="new-password" className="field" />
        </ActionForm>
      </section>

      <section className="card3d p-4 text-sm text-ink/75">
        <h2 className="mb-1 text-xl font-bold text-grape-800">📲 התקנה כאפליקציה</h2>
        <p><b>אנדרואיד (Chrome):</b> תפריט ⋮ ← ״התקנת האפליקציה״ / ״הוספה למסך הבית״.</p>
        <p><b>אייפון (Safari):</b> כפתור השיתוף ⬆️ ← ״הוסף למסך הבית״.</p>
        <p><b>מחשב:</b> סמל ההתקנה בשורת הכתובת של Chrome / Edge.</p>
      </section>
    </div>
  );
}
