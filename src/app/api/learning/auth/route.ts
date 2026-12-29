import { getAuth } from "@/lib/auth/session";
import { after } from "next/server";
import { sendAccountLink } from "@/lib/learning/account-links";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { googleEnabled } from "@/lib/auth/google";
import {
  rateLimit,
  failureLimited,
  recordFailure,
  LIMITS,
} from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { isValidEmail } from "@/lib/inbox";
import { personas } from "@/lib/learning/catalog";
import { signupFields } from "@/lib/learning/signup-attribution";
import { headerCookies, signupEntryFields } from "@/lib/growth/entry";
import {
  countConversion,
  json,
  learner,
  learningCookie,
  openLearningSession,
  renewLearningSession,
  sameSiteJSON,
} from "@/lib/learning/access";

export async function GET() {
  const signedIn = !!(await learner());
  if (signedIn) await renewLearningSession();
  return json({ signedIn, google: googleEnabled() });
}
export async function POST(req: Request) {
  if ((await getAuth())?.childView)
    return json(
      {
        error:
          "במכשיר ילדים פעולות בחשבון מבוגר זמינות רק לאחר יציאה מורשית ממצב ילדים.",
      },
      403,
    );
  if (!sameSiteJSON(req)) return json({ error: "בקשה לא תקינה" }, 403);
  const b = await req.json().catch(() => null);
  if (!b) return json({ error: "בקשה לא תקינה" }, 400);
  if (b.mode === "persona") {
    const account = await learner();
    if (!account) return json({}, 401);
    if (b.persona !== "" && !personas.includes(b.persona)) return json({}, 400);
    await prisma.learningAccount.update({
      where: { id: account.id },
      data: { persona: b.persona || null },
    });
    return json({ ok: true });
  }
  if (b.mode === "logout") {
    const jar = await cookies(),
      token = jar.get(learningCookie)?.value;
    if (token)
      await prisma.learningSession.deleteMany({
        where: { token: hashToken(token) },
      });
    jar.delete(learningCookie);
    return json({ ok: true });
  }
  const ip = await clientIp();
  if (b.mode === "prompt") {
    if (rateLimit("learn-prompt:" + ip, 120, 60000))
      await countConversion(b.action, "prompt");
    return json({ ok: true });
  }
  const email = String(b.email || "")
      .trim()
      .toLowerCase(),
    password = b.password;
  if (
    !["login", "register"].includes(b.mode) ||
    !isValidEmail(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  )
    return json(
      { error: "יש למלא אימייל וסיסמה באורך 8 תווים לפחות (עד 72 בתים)." },
      400,
    );
  if (b.mode === "register" && b.adult !== true)
    return json(
      { error: "לפתיחת חשבון נדרש אישור בגיר/ה. ילדים לומדים עם הורה." },
      400,
    );
  let id: string;
  if (b.mode === "register") {
    if (!rateLimit("learn-register:" + ip, 60, 60000))
      return json({ error: "אפשר לנסות שוב בעוד דקה." }, 429);
    try {
      id = (
        await prisma.learningAccount.create({
          data: {
            consentVersion: "2026-12-03",
            email,
            passwordHash: await hashPassword(password),
            persona: personas.includes(b.persona) ? b.persona : null,
            // Original signup provenance, recorded once here and never overwritten.
            ...signupFields("email", b.action, b.path),
            ...signupEntryFields(headerCookies(req.headers.get("cookie")), req.headers.get("user-agent") ?? ""),
          },
        })
      ).id;
    } catch (e) {
      if (
        !(e instanceof Prisma.PrismaClientKnownRequestError) ||
        e.code !== "P2002"
      )
        throw e;
      return json(
        { error: "לא ניתן לפתוח חשבון בכתובת הזו. נסו כניסה לחשבון קיים." },
        409,
      );
    }
    const registeredId = id;
    after(() =>
      sendAccountLink(req, { id: registeredId, email }, "verify").then(
        () => {},
      ),
    );
  } else {
    const keys = ["learn-login:" + ip, "learn-email:" + hashToken(email)];
    if (
      failureLimited(keys[0], LIMITS.loginFailuresPerIp, 600000) ||
      failureLimited(keys[1], LIMITS.loginFailuresPerEmail, 600000)
    )
      return json({ error: "אפשר לנסות שוב בעוד כמה דקות." }, 429);
    const account = await prisma.learningAccount.findUnique({
      where: { email },
    });
    if (
      !account?.passwordHash ||
      !(await verifyPassword(password, account.passwordHash))
    ) {
      for (const key of keys) recordFailure(key, 600000);
      return json({ error: "פרטי הכניסה אינם תואמים." }, 401);
    }
    id = account.id;
  }
  await openLearningSession(id);
  await countConversion(
    b.action,
    b.mode === "register" ? "registered" : "login",
  );
  return json({ ok: true });
}
