import { getAuth } from "@/lib/auth/session";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  appOrigin,
  exchangeGoogleCode,
  googleRedirectUri,
} from "@/lib/auth/google";
import { countConversion, openLearningSession } from "./access";
import { readContinuation } from "./continuation";
import { signupFields } from "./signup-attribution";
import { headerCookies, signupEntryFields } from "@/lib/growth/entry";

export async function finishLearningGoogle(req: Request) {
  const url = new URL(req.url),
    origin = appOrigin(req);
  const key = (url.searchParams.get("state") || "").slice("learning.".length);
  const record = await readContinuation(key);
  if (!record) return NextResponse.redirect(new URL("/learn", origin));
  const { intent } = record;
  const dest = new URL(intent.url, origin);
  const claim = await prisma.learningAuthAttempt.updateMany({
    where: { key, phase: "pending" },
    data: { phase: "processing" },
  });
  if (!claim.count) return NextResponse.redirect(dest);
  let success = false;
  const code = url.searchParams.get("code");
  const identity = code
    ? await exchangeGoogleCode(code, googleRedirectUri(req))
    : null;
  if (identity && !(await getAuth())?.childView) {
    // A password signup does not establish ownership of its email address.
    const existing = await prisma.learningAccount.findUnique({
      where: { googleSub: identity.sub },
    });
    let account = existing;
    if (!account) {
      try {
        account = await prisma.learningAccount.create({
          data: {
            googleSub: identity.sub,
            email: identity.email,
            verifiedAt: new Date(),
            consentVersion: "2026-12-03",
            // Original signup provenance, recorded once; a later login never rewrites it.
            ...signupFields("google", intent.action, intent.url),
            ...signupEntryFields(headerCookies(req.headers.get("cookie")), req.headers.get("user-agent") ?? ""),
          },
        });
      } catch (error) {
        if (
          !(error instanceof Prisma.PrismaClientKnownRequestError) ||
          error.code !== "P2002"
        )
          throw error;
        account = await prisma.learningAccount.findUnique({
          where: { googleSub: identity.sub },
        });
      }
    }
    if (account) {
      await openLearningSession(account.id);
      await countConversion(intent.action, existing ? "login" : "registered");
      success = true;
    }
  }
  await prisma.learningAuthAttempt.update({
    where: { key },
    data: { phase: success ? "success" : "cancelled" },
  });
  dest.searchParams.set("ka_return", key);
  return NextResponse.redirect(dest);
}
