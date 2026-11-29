import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom, getSettings } from "@/lib/classroom";
import { TEACHER_CAPS, teacherCan } from "@/lib/teacher-permissions";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { Logo } from "@/components/brand/Logo";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { HeroFigure } from "@/components/world/HeroFigure";
import { IntroVideo, introVersion } from "@/components/world/IntroVideo";
import { changeOwnEmailAction, changeOwnPasswordAction, saveIntroAction, saveTeacherCapsAction, saveBrandingAction, saveHeroAction, toggleThemeAction } from "../actions";

export const metadata = { title: "מיתוג והגדרות" };

export default async function SettingsPage() {
  const auth = await requireZone("admin");
  const room = await getClassRoom();
  const [kids, themes] = await Promise.all([
    prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
    prisma.themeSetting.findMany({ where: { classRoomId: room.id }, orderBy: { key: "asc" } }),
  ]);
  const settings = await getSettings(room.id);
  const F = ({ name, label, value, max = 60, dir }: { name: string; label: string; value: string; max?: number; dir?: "ltr" }) => (
    <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} defaultValue={value} maxLength={max} dir={dir} className="field" /></div>
  );
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🎨 מיתוג והגדרות</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="🏫 בית הספר, הכיתה והמותג">
          <div className="mb-4 flex flex-wrap items-center justify-around gap-3 rounded-2xl bg-grape-50 p-4">
            <Logo nameHe={room.appNameHe} size="md" />
            <ChildAvatar config={parseAvatarConfig(null, "preview")} uniform={room} size={110} />
          </div>
          <ActionForm action={saveBrandingAction} submit="שמירת המיתוג">
            <div className="grid gap-3 sm:grid-cols-2">
              <F name="appNameHe" label="שם האפליקציה (עברית)" value={room.appNameHe} max={40} />
              <F name="appNameEn" label="שם באנגלית" value={room.appNameEn} max={40} dir="ltr" />
            </div>
            <F name="slogan" label="סלוגן" value={room.slogan} max={120} />
            <div className="grid gap-3 sm:grid-cols-2">
              <F name="schoolName" label="שם בית הספר" value={room.schoolName} />
              <F name="city" label="עיר" value={room.city} max={40} />
              <F name="className" label="שם הכיתה" value={room.className} max={12} />
              <F name="schoolYear" label="שנת לימודים" value={room.schoolYear} max={20} />
            </div>
            <fieldset className="rounded-2xl border border-grape-100 p-3">
              <legend className="px-1 font-semibold text-grape-800">👕 חולצת בית הספר (על כל האווטארים)</legend>
              <div className="grid grid-cols-3 gap-2 [&_input]:px-2">
                <F name="shirtLine1" label="שורה 1" value={room.shirtLine1} max={14} />
                <F name="shirtLine2" label="שורה 2" value={room.shirtLine2} max={14} />
                <div><label className="label" htmlFor="shirtColor">צבע</label><input id="shirtColor" name="shirtColor" type="color" defaultValue={room.shirtColor} className="h-[3.25rem] w-full rounded-2xl border-2 border-grape-200" /></div>
              </div>
              <p className="mt-1 text-xs text-ink/55">הסמל מודפס בלבן על החולצה, בלי רקע או סימן מים.</p>
            </fieldset>
            <label className="flex items-start gap-2"><input type="checkbox" name="galleryEnabled" defaultChecked={room.galleryEnabled} className="mt-1 size-5" /><span><b>גלריית הכיתה פתוחה</b><br /><span className="text-sm text-ink/60">כבויה כברירת מחדל. גם כשפתוחה — מוצגים רק ילדים שהוריהם אישרו ושסימנתם ״מוצג״ ברשימת התלמידים, ורק כדמות מצוירת.</span></span></label>
          </ActionForm>
        </Panel>
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="👑 גיבור הכיתה">
            <div className="mb-3 flex items-center gap-3">
              <HeroFigure hero={room.heroChild} hasImage={!!room.heroImageKey} uniform={room} size={88} />
              <p className="text-sm text-ink/65">הגיבור מקבל את פני הילדים בדף הבית ובכיתה. אפשר להחליף אותו בכל רגע. התמונה נשמרת באחסון פרטי ומוצגת רק למשתמשים מחוברים.</p>
            </div>
            <ActionForm action={saveHeroAction} submit="שמירה">
              <div><label className="label" htmlFor="heroChildId">מי הגיבור?</label>
                <select id="heroChildId" name="heroChildId" defaultValue={room.heroChildId ?? ""} className="field"><option value="">ללא</option>{kids.map((k) => <option key={k.id} value={k.id}>{k.firstName} {k.lastName ?? ""}</option>)}</select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <F name="heroTitle" label="תואר" value={room.heroTitle} max={30} />
                <div><label className="label" htmlFor="heroImage">איור הגיבור (תמונה)</label><input id="heroImage" name="heroImage" type="file" accept="image/jpeg,image/png,image/webp" className="field text-sm" /></div>
              </div>
              <F name="heroGreeting" label="משפט הפתיחה של הגיבור" value={room.heroGreeting} max={140} />
              {room.heroImageKey && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" className="size-4" /> להסיר את האיור ולהשתמש באווטאר המצויר</label>}
            </ActionForm>
          </Panel>
          <Panel title="🎬 סרטון ההסבר של גיבור הכיתה">
            <p className="mb-3 text-sm text-ink/65">מוצג בעמוד ״סיור בעולם שלנו״, בדף הבית של הילדים ומיד אחרי ההרשמה. הקובץ נשמר באחסון פרטי.</p>
            {room.introVideoKey && <div className="mb-3 w-40"><IntroVideo version={introVersion(room.introVideoKey)} hasPoster={!!room.introPosterKey} /></div>}
            <ActionForm action={saveIntroAction} submit="שמירה">
              <div><label className="label" htmlFor="video">קובץ הסרטון (MP4, עד 25MB)</label><input id="video" name="video" type="file" accept="video/mp4" className="field text-sm" /></div>
              <div><label className="label" htmlFor="poster">תמונת פתיחה (לא חובה)</label><input id="poster" name="poster" type="file" accept="image/jpeg,image/png,image/webp" className="field text-sm" /></div>
              <label className="flex items-start gap-2 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-3">
                <input type="checkbox" name="introPublic" defaultChecked={room.introPublic} className="mt-1 size-5" />
                <span><b>להציג גם בדף הבית הציבורי</b><br /><span className="text-sm text-ink/65">כבוי כברירת מחדל. כשמסומן, כל מי שנכנס לאתר — גם בלי קוד הזמנה — יראה וישמע את הילד שבסרטון ואת שמו. סמנו רק אם זו החלטה מודעת של ההורים שלו.</span></span>
              </label>
              {room.introVideoKey && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="remove" className="size-4" /> להסיר את הסרטון</label>}
            </ActionForm>
          </Panel>
          <Panel title="🧑‍🏫 מה המורה יכולה לשנות?">
            <p className="mb-3 text-sm text-ink/65">המורה תמיד יכולה <b>לצפות</b> בלוח שלה, במשימות, בהודעות ובהתקדמות הכיתה. היא אף פעם לא רואה תמונות של ילדים, קודי הזמנה, מיתוג או הגדרות. כאן קובעים מה מותר לה <b>לשנות</b>:</p>
            {auth.isSuperAdmin ? (
              <ActionForm action={saveTeacherCapsAction} submit="שמירת ההרשאות">
                {TEACHER_CAPS.map((c) => (
                  <label key={c.key} className="flex items-center gap-2.5 rounded-xl border border-grape-100 px-3 py-2 has-checked:border-leaf has-checked:bg-emerald-50">
                    <input type="checkbox" name={c.key} defaultChecked={teacherCan("TEACHER", settings, c.key)} className="size-5 accent-emerald-600" />
                    <span>{c.labelHe}</span>
                  </label>
                ))}
              </ActionForm>
            ) : (
              <ul className="flex flex-col gap-1 text-sm">{TEACHER_CAPS.map((c) => <li key={c.key}>{teacherCan("TEACHER", settings, c.key) ? "✅" : "🔒"} {c.labelHe}</li>)}<li className="mt-1 text-ink/55">רק המנהל/ת הראשי/ת יכול/ה לשנות זאת.</li></ul>
            )}
          </Panel>
          <Panel title="🎉 עיצוב עונתי">
            <div className="flex flex-wrap gap-2">
              {themes.map((t) => (
                <form key={t.id} action={toggleThemeAction}><input type="hidden" name="id" value={t.id} /><button className={`chip cursor-pointer text-base ${t.isActive ? "bg-leaf text-white" : ""}`}>{t.emoji} {t.nameHe}{t.isActive && " ✓"}</button></form>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink/55">מצב פעיל מוצג כסמל בסרגל העליון של הילדים. ערכות עיצוב מלאות לכל חג — בהמשך.</p>
          </Panel>
          <Panel title="👤 החשבון שלי">
            <ActionForm action={changeOwnEmailAction} submit="עדכון">
              <input name="displayName" defaultValue={auth.displayName} maxLength={60} aria-label="שם" className="field" />
              <input name="email" type="email" dir="ltr" required defaultValue={auth.email} aria-label="אימייל" className="field" />
              <p className="text-xs text-ink/55">אם זו כתובת Gmail, אפשר להיכנס איתה גם דרך ״כניסה עם Google״.</p>
            </ActionForm>
          </Panel>
          <Panel title="🔑 הסיסמה שלי">
            <ActionForm action={changeOwnPasswordAction} submit="החלפה" resetOnOk>
              <input name="current" type="password" dir="ltr" required placeholder="סיסמה נוכחית" autoComplete="current-password" className="field" />
              <input name="next" type="password" dir="ltr" required minLength={8} placeholder="סיסמה חדשה (8+)" autoComplete="new-password" className="field" />
            </ActionForm>
          </Panel>
        </div>
      </div>
    </div>
  );
}
