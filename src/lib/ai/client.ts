import { prisma } from "@/lib/db";

export function aiEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

export function aiModel(): string {
  return process.env.OPENAI_MODEL || "gpt-4o-mini";
}

export const CHILD_SAFE_SYSTEM = `אתה כותב תוכן לתלמידים בישראל לפי הכיתה שצוינה בבקשה, בעברית פשוטה, חמה וברורה.
חוקים שאין לחרוג מהם:
- התאם את אוצר המילים, הנושאים ורמת המורכבות לשכבת הגיל. לכיתה א׳ או לגיל שאינו ידוע כתוב במשפטים קצרים ובמילים פשוטות. בלי ניקוד אלא אם התבקש.
- טון חיובי, מעודד ומכיל. בלי אלימות, פחד, עלבונות, נושאים למבוגרים, מותגים או פוליטיקה.
- בלי קישורים, כתובות, מספרי טלפון או פרטים מזהים מעבר לשם פרטי שנמסר לך.
- אין להשוות בין ילדים ואין לדרג ילדים. כולם מתקדמים בקצב שלהם.
- החזר JSON תקין בלבד, בלי טקסט נוסף.`;

type ChatResult = { ok: true; content: string } | { ok: false; error: string };

/** Minimal OpenAI Chat Completions call (JSON mode) + usage logging. */
export async function chatJson(opts: { kind: string; user: string; classRoomId: string; userId: string | null; maxTokens?: number }): Promise<ChatResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { ok: false, error: "AI_DISABLED" };
  const model = aiModel();
  let tokensIn = 0;
  let tokensOut = 0;
  let error: string | null = null;
  let content = "";
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        max_completion_tokens: opts.maxTokens ?? 1200,
        messages: [
          { role: "system", content: CHILD_SAFE_SYSTEM },
          { role: "user", content: opts.user },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });
    const data = await res.json();
    if (!res.ok) error = data?.error?.message?.slice(0, 300) || `HTTP ${res.status}`;
    else {
      content = data.choices?.[0]?.message?.content ?? "";
      tokensIn = data.usage?.prompt_tokens ?? 0;
      tokensOut = data.usage?.completion_tokens ?? 0;
      if (!content) error = "EMPTY_RESPONSE";
    }
  } catch (e) {
    error = e instanceof Error ? e.message.slice(0, 300) : "UNKNOWN";
  }
  await prisma.aIUsageLog.create({
    data: { classRoomId: opts.classRoomId, userId: opts.userId, kind: opts.kind, model, tokensIn, tokensOut, success: !error, error },
  });
  return error ? { ok: false, error } : { ok: true, content };
}

/** Provider-side moderation as a second net. Fails closed on flagged text. */
export async function moderationFlagged(text: string): Promise<boolean> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "omni-moderation-latest", input: text }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.results?.[0]?.flagged;
  } catch {
    return false;
  }
}
