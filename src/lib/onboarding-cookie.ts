import "server-only";
import { cookies } from "next/headers";
import { sign, unsign } from "@/lib/auth/tokens";

const NAME = "eshkol_invite";

/** Remembers a validated invite for 30 minutes while the parent signs up. */
export async function setInviteCookie(inviteId: string) {
  (await cookies()).set(NAME, sign(`${inviteId}:${Date.now() + 30 * 60_000}`), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 60,
  });
}

export async function readInviteCookie(): Promise<string | null> {
  const raw = unsign((await cookies()).get(NAME)?.value);
  if (!raw) return null;
  const [id, exp] = raw.split(":");
  return Number(exp) > Date.now() ? id : null;
}

export async function clearInviteCookie() {
  (await cookies()).delete(NAME);
}
