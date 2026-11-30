import { chatJson, moderationFlagged } from "./client";
import { sanitizeChildText } from "./safety";

type Ctx = { classRoomId: string; className: string; userId: string | null };
export type Generated = { ok: true; title: string; body: string; summary?: string } | { ok: false; error: string };

function parse(content: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(content);
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

async function finish(title: string, body: string, summary?: string): Promise<Generated> {
  const t = sanitizeChildText(title, 80);
  const b = sanitizeChildText(body);
  const s = summary ? sanitizeChildText(summary, 200) : null;
  if (!t.ok || !b.ok) return { ok: false, error: `התוכן לא עבר את בדיקת הבטיחות: ${[...t.reasons, ...b.reasons].join("; ") || "ריק"}` };
  if (await moderationFlagged(`${t.text}\n${b.text}`)) return { ok: false, error: "התוכן סומן כלא מתאים על ידי מסנן הבטיחות." };
  return { ok: true, title: t.text, body: b.text, summary: s?.text };
}

const clean = (v: string, max = 60) => v.replace(/[\n\r"{}<>]/g, " ").trim().slice(0, max);

export async function generateStory(ctx: Ctx, p: { childName?: string; teacherName: string; heroName?: string; theme: string }): Promise<Generated> {
  const who = p.childName ? `הגיבור/ה של הסיפור: ${clean(p.childName)}.` : p.heroName ? `הגיבור של הסיפור: ${clean(p.heroName)}, גיבור הכיתה.` : "הגיבורים: ילדי הכיתה כולם יחד.";
  const res = await chatJson({
    ...ctx,
    kind: "story",
    maxTokens: 1500,
    user: `כתוב סיפור הרפתקה קצר (180–260 מילים) לילדי כיתה ${clean(ctx.className)}.
${who}
המורה ${clean(p.teacherName)} מופיעה כדמות חמה שמדריכה ומעודדת.
נושא הסיפור: ${clean(p.theme, 120)}.
סוף טוב עם מסר של חברות, סקרנות או עזרה לזולת. חלק לפסקאות קצרות.
החזר JSON: {"title": "כותרת קצרה", "summary": "משפט אחד מסקרן", "body": "הסיפור"}`,
  });
  if (!res.ok) return res;
  const j = parse(res.content);
  if (!j) return { ok: false, error: "תשובת ה־AI לא הייתה תקינה. נסו שוב." };
  return finish(str(j.title), str(j.body), str(j.summary));
}

export async function generateGreeting(ctx: Ctx, p: { childName: string; occasion: string; teacherName: string }): Promise<Generated> {
  const res = await chatJson({
    ...ctx,
    kind: "greeting",
    maxTokens: 400,
    user: `כתוב ברכה אישית קצרה (3–4 משפטים) לתלמיד/ה בכיתה ${clean(ctx.className)} בשם ${clean(p.childName)}.
האירוע: ${clean(p.occasion, 120)}. הברכה מהמורה ${clean(p.teacherName)} ומכל הכיתה.
החזר JSON: {"title": "כותרת של 2–4 מילים", "body": "הברכה"}`,
  });
  if (!res.ok) return res;
  const j = parse(res.content);
  if (!j) return { ok: false, error: "תשובת ה־AI לא הייתה תקינה. נסו שוב." };
  return finish(str(j.title), str(j.body));
}

export async function generateQuiz(ctx: Ctx, p: { topic: string }): Promise<Generated> {
  const res = await chatJson({
    ...ctx,
    kind: "quiz",
    maxTokens: 900,
    user: `כתוב חידון קצר לכיתה ${clean(ctx.className)} בנושא: ${clean(p.topic, 120)}.
5 שאלות ברמת הכיתה, לכל שאלה 3 תשובות אפשריות, תשובה נכונה אחת ורמז עדין.
החזר JSON: {"title": "שם החידון", "questions": [{"q": "שאלה", "options": ["א","ב","ג"], "answer": "התשובה הנכונה", "hint": "רמז"}]}`,
  });
  if (!res.ok) return res;
  const j = parse(res.content);
  const qs = Array.isArray(j?.questions) ? (j!.questions as Record<string, unknown>[]) : [];
  if (!j || qs.length === 0) return { ok: false, error: "תשובת ה־AI לא הייתה תקינה. נסו שוב." };
  const body = qs
    .slice(0, 8)
    .map((q, i) => {
      const options = Array.isArray(q.options) ? q.options.map(str).join(" / ") : "";
      return `${i + 1}. ${str(q.q)}\nאפשרויות: ${options}\nתשובה: ${str(q.answer)}\nרמז: ${str(q.hint)}`;
    })
    .join("\n\n");
  return finish(str(j.title), body);
}

export async function generateColoringPrompt(ctx: Ctx, p: { theme: string }): Promise<Generated> {
  const res = await chatJson({
    ...ctx,
    kind: "coloring",
    maxTokens: 500,
    user: `הכן רעיון לדף צביעה להדפסה לכיתה ${clean(ctx.className)} בנושא: ${clean(p.theme, 120)}.
החזר JSON: {"title": "שם הדף", "body": "תיאור קצר בעברית של הציור (2–3 משפטים) ואחריו שורה שמתחילה ב-PROMPT: עם תיאור באנגלית למחולל תמונות: black and white line art coloring page, thick outlines, no shading, child friendly"}`,
  });
  if (!res.ok) return res;
  const j = parse(res.content);
  if (!j) return { ok: false, error: "תשובת ה־AI לא הייתה תקינה. נסו שוב." };
  return finish(str(j.title), str(j.body));
}
