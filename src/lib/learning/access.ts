import "server-only";
import { getAuth } from "@/lib/auth/session";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { consentCookie } from "@/lib/site-preferences";
import { actions } from "./catalog";

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export const learningCookie = "kita_learning_session";
export async function learner() {
  const token = (await cookies()).get(learningCookie)?.value;
  if (!token || (await getAuth())?.childView) return null;
  const session = await prisma.learningSession.findUnique({
    where: { token: hashToken(token) },
    include: {
      account: {
        select: {
          id: true,
          email: true,
          persona: true,
          shareCode: true,
          verifiedAt: true,
          receiveResources: true,
        },
      },
    },
  });
  return session && session.expiresAt > new Date() ? session.account : null;
}
const SESSION_DAYS = 60;
export async function openLearningSession(accountId: string) {
  const token = newToken(),
    expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  await prisma.learningSession.create({
    data: { token: hashToken(token), accountId, expiresAt: expires },
  });
  (await cookies()).set(learningCookie, token, { ...cookieOptions, expires });
}
/** People who keep coming back stay signed in: a valid session gets its 60 days again, at most once a day. */
export async function renewLearningSession() {
  const jar = await cookies(),
    token = jar.get(learningCookie)?.value;
  if (!token) return;
  const now = Date.now(),
    expires = new Date(now + SESSION_DAYS * 864e5);
  const renewed = await prisma.learningSession.updateMany({
    where: { token: hashToken(token), expiresAt: { gt: new Date(now), lt: new Date(now + (SESSION_DAYS - 1) * 864e5) } },
    data: { expiresAt: expires },
  });
  if (renewed.count) jar.set(learningCookie, token, { ...cookieOptions, expires });
}
export async function countConversion(
  action: unknown,
  stage: "prompt" | "registered" | "login",
) {
  if (
    (await cookies()).get(consentCookie)?.value !== "allow" ||
    !actions.some((a) => a === action)
  )
    return;
  const key = {
    day: new Date().toISOString().slice(0, 10),
    action: String(action),
    stage,
  };
  await prisma.learningConversion.upsert({
    where: { day_action_stage: key },
    create: { ...key, count: 1 },
    update: { count: { increment: 1 } },
  });
}
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function sameSiteJSON(req: Request) {
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return false;
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients do not send ambient browser cookies.
  try {
    return (
      new URL(origin).host === req.headers.get("host") ||
      origin === process.env.APP_URL?.replace(/\/$/, "")
    );
  } catch {
    return false;
  }
}
