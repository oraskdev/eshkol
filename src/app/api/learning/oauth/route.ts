import { getAuth } from "@/lib/auth/session";
import { appOrigin, googleEnabled, googleRedirectUri } from "@/lib/auth/google";
import { parseIntent } from "@/lib/learning/intent";
import { startContinuation, takeReturn } from "@/lib/learning/continuation";
import { json, sameSiteJSON } from "@/lib/learning/access";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export async function POST(req: Request) {
  if ((await getAuth())?.childView)
    return json(
      {
        error:
          "במכשיר ילדים פעולות בחשבון מבוגר זמינות רק לאחר יציאה מורשית ממצב ילדים.",
      },
      403,
    );
  if (!sameSiteJSON(req)) return json({}, 403);
  const body = await req.json().catch(() => null),
    intent = parseIntent(body?.intent);
  if (!intent || body?.adult !== true)
    return json({ error: "נדרש אישור בגיר/ה כדי להמשיך." }, 400);
  if (!googleEnabled())
    return json(
      { error: "התחברות Google אינה זמינה כרגע. אפשר להמשיך באימייל." },
      503,
    );
  if (!rateLimit("learn-google:" + (await clientIp()), 90, 60_000))
    return json({ error: "אפשר לנסות שוב בעוד דקה." }, 429);
  const state = "learning." + (await startContinuation(intent));
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(req),
    response_type: "code",
    scope: "openid email",
    state,
    prompt: "select_account",
  }).toString();
  return json({ url: url.href });
}

export async function GET(req: Request) {
  const key = new URL(req.url, appOrigin(req)).searchParams.get("key") || "";
  return json((await takeReturn(key)) ?? {});
}
