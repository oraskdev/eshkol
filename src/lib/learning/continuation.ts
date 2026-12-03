import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { cookieOptions } from "./access";
import { parseIntent, type Intent } from "./intent";

const lifetime = 10 * 60_000;
const cookie = (key: string) => "ka_flow_" + key;

export async function startContinuation(intent: Intent) {
  const key = newToken(),
    browser = newToken(),
    now = new Date();
  await prisma.learningAuthAttempt.deleteMany({
    where: { expiresAt: { lte: now } },
  });
  await prisma.learningAuthAttempt.create({
    data: {
      key,
      browserHash: hashToken(browser),
      intent: JSON.parse(JSON.stringify(intent)),
      expiresAt: new Date(now.getTime() + lifetime),
    },
  });
  (await cookies()).set(cookie(key), browser, {
    ...cookieOptions,
    maxAge: lifetime / 1000,
  });
  return key;
}

export async function readContinuation(key: string) {
  if (!/^[a-zA-Z0-9_-]{43}$/.test(key)) return null;
  const browser = (await cookies()).get(cookie(key))?.value;
  if (!browser) return null;
  const record = await prisma.learningAuthAttempt.findUnique({
    where: { key },
  });
  if (
    !record ||
    record.browserHash !== hashToken(browser) ||
    record.expiresAt <= new Date()
  )
    return null;
  const intent = parseIntent(record.intent);
  return intent ? { intent, phase: record.phase } : null;
}

export async function takeReturn(key: string) {
  const record = await readContinuation(key);
  if (!record || !["success", "cancelled"].includes(record.phase)) return null;
  const gone = await prisma.learningAuthAttempt.deleteMany({
    where: { key, phase: record.phase },
  });
  if (!gone.count) return null;
  (await cookies()).delete(cookie(key));
  return { intent: record.intent, success: record.phase === "success" };
}
